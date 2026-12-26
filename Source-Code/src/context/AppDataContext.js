import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../config/firebase';
import { SERVICE_CATEGORIES, INITIAL_TECHNICIANS, INITIAL_OFFERS } from '../data/seedData';
import { useAuth } from './AuthContext';

const AppDataContext = createContext();
const STORAGE_KEY = '@fixitfast_app_data_v1';

export function AppDataProvider({ children }) {
  const { user, profile } = useAuth();
  const [services, setServices] = useState(SERVICE_CATEGORIES);
  const [technicians, setTechnicians] = useState(INITIAL_TECHNICIANS);
  const [offers] = useState(INITIAL_OFFERS);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [complaints, setComplaints] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const cached = await AsyncStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.services) setServices(parsed.services);
          if (parsed.technicians) setTechnicians(parsed.technicians);
          if (parsed.bookings) setBookings(parsed.bookings);
          if (parsed.payments) setPayments(parsed.payments);
          if (parsed.reviews) setReviews(parsed.reviews);
          if (parsed.notifications) setNotifications(parsed.notifications);
          if (parsed.warranties) setWarranties(parsed.warranties);
          if (parsed.complaints) setComplaints(parsed.complaints);
        }
      } catch (err) {
        console.warn('Cache load failed:', err.message);
      }
      if (isFirebaseConfigured) {
        try {
          const snap = await getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc')));
          if (!snap.empty) {
            setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          }
        } catch (err) {
          console.warn('Firestore sync skipped:', err.message);
        }
      }
    })();
  }, []);

  const persist = async (next) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      console.warn('Persist failed:', err.message);
    }
  };

  const pushNotification = async (title, message, bookingId = null) => {
    const newNotif = {
      id: `notif-${Date.now()}`,
      userId: user?.uid || 'guest',
      title,
      message,
      bookingId,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [newNotif, ...notifications];
    setNotifications(updated);
    await persist({ services, technicians, bookings, payments, reviews, notifications: updated, warranties, complaints });
    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'notifications'), newNotif);
      } catch (_) {}
    }
    return newNotif;
  };

  const markNotificationRead = async (notifId) => {
    const updated = notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n));
    setNotifications(updated);
    await persist({ services, technicians, bookings, payments, reviews, notifications: updated, warranties, complaints });
  };

  const uploadIssuePhoto = async (localUri) => {
    if (!localUri) return '';
    if (!isFirebaseConfigured || !user?.uid) return localUri;
    try {
      const response = await fetch(localUri);
      const blob = await response.blob();
      const storageRef = ref(storage, `bookings/${user.uid}/${Date.now()}.jpg`);
      await uploadBytes(storageRef, blob);
      return await getDownloadURL(storageRef);
    } catch (err) {
      console.warn('Photo upload fallback to local URI:', err.message);
      return localUri;
    }
  };

  const assignTechnicianForCategory = (categoryName) => {
    const match = technicians.find(
      (t) => t.specialization === categoryName && t.available
    );
    return match || technicians[0];
  };

  const createBooking = async ({
    service,
    description,
    address,
    date,
    time,
    photoUri,
    paymentMethod,
    priceBreakdown,
  }) => {
    const uploadedPhotoUrl = await uploadIssuePhoto(photoUri);
    const assignedTech = assignTechnicianForCategory(service.name);

    const newBooking = {
      id: `BK-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: user?.uid || 'guest',
      customerName: profile?.name || user?.displayName || 'Customer',
      serviceId: service.id,
      serviceName: service.name,
      description,
      address,
      date,
      time,
      photoUrl: uploadedPhotoUrl,
      status: 'Technician Assigned',
      technicianId: assignedTech?.id || null,
      technicianName: assignedTech?.name || 'Pending Assignment',
      technicianPhone: assignedTech?.phone || '',
      etaMinutes: assignedTech?.etaMinutes || 25,
      paymentMethod: paymentMethod || 'Cash on Service',
      paymentStatus: paymentMethod === 'Cash on Service' ? 'Pending' : 'Paid',
      priceBreakdown,
      totalAmount: priceBreakdown.total,
      createdAt: new Date().toISOString(),
    };

    const nextBookings = [newBooking, ...bookings];
    setBookings(nextBookings);

    const newPayment = {
      id: `PAY-${Date.now()}`,
      bookingId: newBooking.id,
      userId: user?.uid || 'guest',
      amount: newBooking.totalAmount,
      method: newBooking.paymentMethod,
      status: newBooking.paymentStatus,
      createdAt: new Date().toISOString(),
    };
    const nextPayments = [newPayment, ...payments];
    setPayments(nextPayments);

    const newNotif = {
      id: `notif-${Date.now()}`,
      userId: user?.uid || 'guest',
      title: 'Booking Confirmed & Technician Assigned',
      message: `${assignedTech?.name} is assigned for your ${service.name} request (${newBooking.id}).`,
      bookingId: newBooking.id,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const nextNotifs = [newNotif, ...notifications];
    setNotifications(nextNotifs);

    await persist({
      services,
      technicians,
      bookings: nextBookings,
      payments: nextPayments,
      reviews,
      notifications: nextNotifs,
      warranties,
      complaints,
    });

    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'bookings'), newBooking);
        await addDoc(collection(db, 'payments'), newPayment);
        await addDoc(collection(db, 'notifications'), newNotif);
      } catch (err) {
        console.warn('Firestore write error:', err.message);
      }
    }

    return newBooking;
  };

  const updateBookingStatus = async (bookingId, status) => {
    const nextBookings = bookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            status,
            paymentStatus: status === 'Completed' ? 'Paid' : b.paymentStatus,
            updatedAt: new Date().toISOString(),
          }
        : b
    );
    setBookings(nextBookings);

    let nextWarranties = warranties;
    if (status === 'Completed') {
      const target = bookings.find((b) => b.id === bookingId);
      const alreadyHas = warranties.some((w) => w.bookingId === bookingId);
      if (target && !alreadyHas) {
        const warrantyRecord = {
          id: `WRN-${Date.now()}`,
          bookingId,
          userId: target.userId,
          serviceName: target.serviceName,
          technicianName: target.technicianName,
          serviceDate: new Date().toISOString().split('T')[0],
          durationDays: 30,
          totalPaid: target.totalAmount,
          terms: 'Covers workmanship and replaced FixItFast parts for 30 days from service completion.',
        };
        nextWarranties = [warrantyRecord, ...warranties];
        setWarranties(nextWarranties);
        if (isFirebaseConfigured) {
          try {
            await addDoc(collection(db, 'warranties'), warrantyRecord);
          } catch (_) {}
        }
      }
    }

    const newNotif = {
      id: `notif-${Date.now()}`,
      userId: user?.uid || 'guest',
      title: `Booking ${status}`,
      message: `Your booking ${bookingId} status is now: ${status}.`,
      bookingId,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const nextNotifs = [newNotif, ...notifications];
    setNotifications(nextNotifs);

    await persist({
      services,
      technicians,
      bookings: nextBookings,
      payments,
      reviews,
      notifications: nextNotifs,
      warranties: nextWarranties,
      complaints,
    });

    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), { status });
      } catch (_) {}
    }
  };

  const addReview = async ({ bookingId, technicianId, technicianName, serviceName, rating, comment }) => {
    const newReview = {
      id: `REV-${Date.now()}`,
      bookingId,
      userId: user?.uid || 'guest',
      customerName: profile?.name || 'Customer',
      technicianId,
      technicianName,
      serviceName,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };
    const nextReviews = [newReview, ...reviews];
    setReviews(nextReviews);

    await persist({
      services,
      technicians,
      bookings,
      payments,
      reviews: nextReviews,
      notifications,
      warranties,
      complaints,
    });

    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'reviews'), newReview);
      } catch (_) {}
    }
    return newReview;
  };

  const addService = async (service) => {
    const newService = {
      ...service,
      id: `cat-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const nextServices = [...services, newService];
    setServices(nextServices);
    await persist({ services: nextServices, technicians, bookings, payments, reviews, notifications, warranties, complaints });
    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'services'), newService);
      } catch (err) {
        console.warn('Firestore addService error:', err.message);
      }
    }
    return newService;
  };

  const updateServicePrice = async (serviceId, basePrice) => {
    const nextServices = services.map((s) => (s.id === serviceId ? { ...s, basePrice } : s));
    setServices(nextServices);
    await persist({ services: nextServices, technicians, bookings, payments, reviews, notifications, warranties, complaints });
    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'services', serviceId), {
          basePrice,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Firestore updateServicePrice error:', err.message);
      }
    }
  };

  const addTechnician = async (tech) => {
    const newTech = {
      ...tech,
      id: `tech-${Date.now()}`,
      rating: 4.8,
      reviewsCount: 0,
      verified: true,
      available: true,
      etaMinutes: 20,
      avatarColor: '#2563EB',
      createdAt: new Date().toISOString(),
    };
    const nextTechs = [...technicians, newTech];
    setTechnicians(nextTechs);
    await persist({ services, technicians: nextTechs, bookings, payments, reviews, notifications, warranties, complaints });
    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'technicians'), newTech);
      } catch (err) {
        console.warn('Firestore addTechnician error:', err.message);
      }
    }
    return newTech;
  };

  const uploadComplaintImage = async (localUri) => {
    if (!localUri) return '';
    if (!isFirebaseConfigured || !user?.uid) return localUri;
    try {
      const response = await fetch(localUri);
      const blob = await response.blob();
      const storageRef = ref(storage, `complaints/${user.uid}/${Date.now()}.jpg`);
      await uploadBytes(storageRef, blob);
      return await getDownloadURL(storageRef);
    } catch (err) {
      console.warn('Complaint image upload fallback:', err.message);
      return localUri;
    }
  };

  const addComplaint = async (subject, details, imageUri = '') => {
    const photoUrl = imageUri ? await uploadComplaintImage(imageUri) : '';
    const newItem = {
      id: `CMP-${Date.now()}`,
      userId: user?.uid || 'guest',
      customerName: profile?.name || 'Customer',
      subject,
      details,
      photoUrl,
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    const nextComplaints = [newItem, ...complaints];
    setComplaints(nextComplaints);
    await persist({ services, technicians, bookings, payments, reviews, notifications, warranties, complaints: nextComplaints });
    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'complaints'), newItem);
      } catch (err) {
        console.warn('Firestore addComplaint error:', err.message);
      }
    }
    return newItem;
  };

  const cancelBooking = async (bookingId) => updateBookingStatus(bookingId, 'Cancelled');

  const getBookings = async () => {
    if (isFirebaseConfigured) {
      try {
        const snap = await getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc')));
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (rows.length) setBookings(rows);
        return rows;
      } catch (err) {
        console.warn('Firestore getBookings error:', err.message);
      }
    }
    return bookings;
  };

  const getTechnicians = async () => {
    if (isFirebaseConfigured) {
      try {
        const snap = await getDocs(collection(db, 'technicians'));
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (rows.length) setTechnicians(rows);
        return rows;
      } catch (err) {
        console.warn('Firestore getTechnicians error:', err.message);
      }
    }
    return technicians;
  };

  const getServices = async () => {
    if (isFirebaseConfigured) {
      try {
        const snap = await getDocs(collection(db, 'services'));
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (rows.length) setServices(rows);
        return rows;
      } catch (err) {
        console.warn('Firestore getServices error:', err.message);
      }
    }
    return services;
  };

  return (
    <AppDataContext.Provider
      value={{
        services,
        technicians,
        offers,
        bookings,
        payments,
        reviews,
        notifications,
        warranties,
        complaints,
        unreadCount: notifications.filter((n) => !n.read).length,
        createBooking,
        updateBookingStatus,
        cancelBooking,
        getBookings,
        getTechnicians,
        getServices,
        addReview,
        pushNotification,
        markNotificationRead,
        addService,
        updateServicePrice,
        addTechnician,
        addComplaint,
        uploadComplaintImage,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export const useAppData = () => useContext(AppDataContext);
