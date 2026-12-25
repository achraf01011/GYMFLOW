import { mockAccessLogs } from '@/features/access-control/mocks/accessLogs';
import { mockCoaches } from '@/features/coaches/mocks/coaches';
import { mockFitnessClasses } from '@/features/classes/mocks/fitnessClasses';
import { mockUsers } from '@/features/auth/mocks/users';
import { seedMembers as mockMembers } from '@/features/members/mocks/members';
import { mockPayments } from '@/features/payments/mocks/payments';
import { mockProgressRecords } from '@/features/progress/mocks/progressRecords';
import { mockReservations } from '@/features/reservations/mocks/reservations';
import { mockClassSessions } from '@/features/schedule/mocks/classSessions';
import { mockSubscriptionPlans } from '@/features/subscriptions/mocks/plans';
import { mockSubscriptions } from '@/features/subscriptions/mocks/subscriptions';
import { calculateMockDashboardStats } from '@/features/dashboard/services/dashboardStatsCalculator';

type IdentifiedRecord = { id: string };

function validDate(value: string | null | undefined): boolean {
  return value == null || (value.trim() !== '' && Number.isFinite(Date.parse(value)));
}

function ensureUniqueIds(collections: Record<string, readonly IdentifiedRecord[]>, errors: string[]) {
  const seen = new Map<string, string>();
  for (const [collectionName, records] of Object.entries(collections)) {
    const withinCollection = new Set<string>();
    for (const record of records) {
      if (withinCollection.has(record.id)) errors.push(`${collectionName}: identifiant dupliqué ${record.id}`);
      withinCollection.add(record.id);
      const previousCollection = seen.get(record.id);
      if (previousCollection) errors.push(`ID ${record.id} partagé par ${previousCollection} et ${collectionName}`);
      else seen.set(record.id, collectionName);
    }
  }
}

/** Throws with every detected fixture inconsistency. Intended for Mock-mode startup and verification. */
export function validateMockDomainData(now = new Date()): true {
  const errors: string[] = [];
  const locationIds = new Set(['10000000-0000-4000-8000-000000000001']);
  const memberIds = new Set(mockMembers.map((member) => member.id));
  const userById = new Map(mockUsers.map((user) => [user.id, user]));
  const coachById = new Map(mockCoaches.map((coach) => [coach.id, coach]));
  const classIds = new Set(mockFitnessClasses.map((fitnessClass) => fitnessClass.id));
  const planIds = new Set(mockSubscriptionPlans.map((plan) => plan.id));
  const subscriptionById = new Map(mockSubscriptions.map((subscription) => [subscription.id, subscription]));
  const sessionById = new Map(mockClassSessions.map((session) => [session.id, session]));

  ensureUniqueIds({
    users: mockUsers,
    members: mockMembers,
    coaches: mockCoaches,
    plans: mockSubscriptionPlans,
    subscriptions: mockSubscriptions,
    payments: mockPayments,
    classes: mockFitnessClasses,
    sessions: mockClassSessions,
    reservations: mockReservations,
    progressRecords: mockProgressRecords,
    accessLogs: mockAccessLogs,
  }, errors);

  for (const user of mockUsers) {
    if (user.linkedEntityId && user.role === 'ADHERENT' && !memberIds.has(user.linkedEntityId)) {
      errors.push(`Utilisateur ${user.id}: membre lié introuvable ${user.linkedEntityId}`);
    }
    if (user.linkedEntityId && user.role === 'COACH' && !coachById.has(user.linkedEntityId)) {
      errors.push(`Utilisateur ${user.id}: coach lié introuvable ${user.linkedEntityId}`);
    }
  }

  for (const member of mockMembers) {
    if (!locationIds.has(member.locationId)) errors.push(`Membre ${member.id}: club inconnu ${member.locationId}`);
    if (!validDate(member.createdAt) || !validDate(member.birthDate)) errors.push(`Membre ${member.id}: date invalide`);
  }

  for (const coach of mockCoaches) {
    const user = userById.get(coach.userId);
    if (!user || user.role !== 'COACH' || user.linkedEntityId !== coach.id) errors.push(`Coach ${coach.id}: utilisateur coach lié invalide`);
    if (!locationIds.has(coach.locationId)) errors.push(`Coach ${coach.id}: club inconnu ${coach.locationId}`);
    if (!validDate(coach.hiredAt)) errors.push(`Coach ${coach.id}: date d'embauche invalide`);
  }

  for (const plan of mockSubscriptionPlans) {
    if (!Number.isInteger(plan.durationDays) || plan.durationDays <= 0) errors.push(`Formule ${plan.id}: durée invalide`);
    if (!Number.isFinite(plan.price) || plan.price < 0) errors.push(`Formule ${plan.id}: prix invalide`);
    if (plan.currency !== 'MAD') errors.push(`Formule ${plan.id}: devise mock inattendue`);
  }

  for (const subscription of mockSubscriptions) {
    if (!memberIds.has(subscription.memberId)) errors.push(`Abonnement ${subscription.id}: membre introuvable ${subscription.memberId}`);
    if (!planIds.has(subscription.planId)) errors.push(`Abonnement ${subscription.id}: formule introuvable ${subscription.planId}`);
    if (!validDate(subscription.startDate) || !validDate(subscription.endDate) || subscription.endDate < subscription.startDate) {
      errors.push(`Abonnement ${subscription.id}: période invalide`);
    }
  }

  for (const payment of mockPayments) {
    if (!subscriptionById.has(payment.subscriptionId)) errors.push(`Paiement ${payment.id}: abonnement introuvable ${payment.subscriptionId}`);
    if (!Number.isFinite(payment.amount) || payment.amount < 0) errors.push(`Paiement ${payment.id}: montant négatif ou invalide`);
    if (payment.currency !== 'MAD') errors.push(`Paiement ${payment.id}: devise mock inattendue`);
    if (!validDate(payment.paidAt)) errors.push(`Paiement ${payment.id}: date invalide`);
    if ((payment.status === 'PAID' || payment.status === 'REFUNDED') && !payment.paidAt) errors.push(`Paiement ${payment.id}: date requise pour ${payment.status}`);
  }

  for (const fitnessClass of mockFitnessClasses) {
    if (!Number.isInteger(fitnessClass.durationMinutes) || fitnessClass.durationMinutes <= 0) {
      errors.push(`Cours ${fitnessClass.id}: durée invalide`);
    }
  }

  for (const session of mockClassSessions) {
    if (!classIds.has(session.classId)) errors.push(`Séance ${session.id}: cours introuvable ${session.classId}`);
    if (!coachById.has(session.coachId)) errors.push(`Séance ${session.id}: coach introuvable ${session.coachId}`);
    if (!locationIds.has(session.locationId)) errors.push(`Séance ${session.id}: club inconnu ${session.locationId}`);
    if (!validDate(session.startsAt) || !validDate(session.endsAt) || Date.parse(session.endsAt) <= Date.parse(session.startsAt)) {
      errors.push(`Séance ${session.id}: période invalide`);
    }
    if (!Number.isInteger(session.capacity) || session.capacity <= 0) errors.push(`Séance ${session.id}: capacité invalide`);
  }

  const reservationPairs = new Set<string>();
  for (const reservation of mockReservations) {
    if (!memberIds.has(reservation.memberId)) errors.push(`Réservation ${reservation.id}: membre introuvable ${reservation.memberId}`);
    if (!sessionById.has(reservation.sessionId)) errors.push(`Réservation ${reservation.id}: séance introuvable ${reservation.sessionId}`);
    if (!validDate(reservation.createdAt)) errors.push(`Réservation ${reservation.id}: date invalide`);
    const pair = `${reservation.memberId}:${reservation.sessionId}`;
    if (reservationPairs.has(pair)) errors.push(`Réservation dupliquée pour ${pair}`);
    reservationPairs.add(pair);
  }
  for (const session of mockClassSessions) {
    const occupyingReservations = mockReservations.filter((reservation) =>
      reservation.sessionId === session.id && ['BOOKED', 'CHECKED_IN'].includes(reservation.status),
    ).length;
    if (occupyingReservations > session.capacity) errors.push(`Séance ${session.id}: capacité dépassée (${occupyingReservations}/${session.capacity})`);
  }

  for (const record of mockProgressRecords) {
    if (!memberIds.has(record.memberId)) errors.push(`Progression ${record.id}: membre introuvable ${record.memberId}`);
    if (!validDate(record.measurementDate)) errors.push(`Progression ${record.id}: date invalide`);
    if (![record.weight, record.bodyFatPercentage, record.waistCircumference ?? 0].every(Number.isFinite)
      || record.weight <= 0 || record.bodyFatPercentage < 0 || record.bodyFatPercentage > 100 || (record.waistCircumference ?? 0) <= 0) {
      errors.push(`Progression ${record.id}: mesure hors plage`);
    }
  }

  for (const log of mockAccessLogs) {
    if (!userById.has(log.userId)) errors.push(`Accès ${log.id}: utilisateur introuvable ${log.userId}`);
    if (!locationIds.has(log.locationId)) errors.push(`Accès ${log.id}: club inconnu ${log.locationId}`);
    if (!validDate(log.occurredAt)) errors.push(`Accès ${log.id}: date invalide`);
  }

  const stats = calculateMockDashboardStats(now);
  const revenueForCurrentMonth = mockPayments
    .filter((payment) => payment.status === 'PAID' && payment.paidAt?.slice(0, 7) === stats.monthlyRevenueChart?.at(-1)?.month)
    .reduce((sum, payment) => sum + payment.amount, 0);
  if (stats.totalMembers !== mockMembers.length) errors.push('Dashboard: totalMembers incohérent');
  if (stats.activeMembers !== mockMembers.filter((member) => member.status === 'ACTIVE').length) errors.push('Dashboard: activeMembers incohérent');
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(now);
  if (stats.activeSubscriptions !== mockSubscriptions.filter((subscription) =>
    subscription.status === 'ACTIVE' && subscription.startDate <= today && subscription.endDate >= today,
  ).length) errors.push('Dashboard: activeSubscriptions incohérent');
  if (stats.pendingPayments !== mockPayments.filter((payment) => payment.status === 'PENDING').length) errors.push('Dashboard: pendingPayments incohérent');
  if (stats.monthlyRevenue !== revenueForCurrentMonth) errors.push('Dashboard: monthlyRevenue incohérent avec les paiements du mois');
  if (stats.reservations?.total !== mockReservations.length) errors.push('Dashboard: totalReservations incohérent');
  if (stats.reservations && (
    stats.reservations.booked !== mockReservations.filter((item) => item.status === 'BOOKED').length
    || stats.reservations.waitlisted !== mockReservations.filter((item) => item.status === 'WAITLISTED').length
    || stats.reservations.cancelled !== mockReservations.filter((item) => item.status === 'CANCELLED').length
    || stats.reservations.checkedIn !== mockReservations.filter((item) => item.status === 'CHECKED_IN').length
    || stats.reservations.noShow !== mockReservations.filter((item) => item.status === 'NO_SHOW').length
    || stats.reservations.booked + stats.reservations.waitlisted + stats.reservations.cancelled + stats.reservations.checkedIn + stats.reservations.noShow !== stats.reservations.total
  )) {
    errors.push('Dashboard: ventilation des réservations incohérente');
  }
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(now);
  const checkIns = mockAccessLogs.filter((log) => {
    const user = userById.get(log.userId);
    return user?.role === 'ADHERENT' && log.eventType === 'ENTRY' && log.result === 'GRANTED';
  });
  if (stats.attendance?.todayCheckIns !== checkIns.filter((log) => log.occurredAt.slice(0, 10) === todayKey).length) {
    errors.push('Dashboard: check-ins du jour incohérents');
  }
  if (stats.attendance?.monthToDateCheckIns !== checkIns.filter((log) =>
    log.occurredAt.slice(0, 7) === todayKey.slice(0, 7) && log.occurredAt.slice(0, 10) <= todayKey,
  ).length) errors.push('Dashboard: check-ins du mois incohérents');
  if (stats.upcomingClasses !== mockClassSessions.filter((session) =>
    session.status === 'SCHEDULED' && Date.parse(session.startsAt) > now.getTime(),
  ).length) errors.push('Dashboard: nombre de séances à venir incohérent');
  if (stats.monthlyRevenueChart?.some((point) => point.amount !== mockPayments
    .filter((payment) => payment.status === 'PAID' && payment.paidAt?.startsWith(point.month))
    .reduce((sum, payment) => sum + payment.amount, 0))) {
    errors.push('Dashboard: série de revenus mensuels incohérente');
  }
  const lastChartMonth = stats.memberGrowthChart?.at(-1)?.month ?? '';
  const chartMemberCount = mockMembers.filter((member) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Casablanca' }).format(new Date(member.createdAt)).slice(0, 7) <= lastChartMonth,
  ).length;
  if (stats.memberGrowthChart?.at(-1)?.totalMembers !== chartMemberCount) {
    errors.push('Dashboard: série de croissance des membres incohérente');
  }

  if (errors.length) throw new Error(`Mock GYMFLOW invalide:\n- ${errors.join('\n- ')}`);
  return true;
}
