import '../models/patient_models.dart';
import 'repository_interfaces.dart';

PatientRepositoryBundle createMockRepositoryBundle() {
  final store = MockPatientStore.seeded();
  return PatientRepositoryBundle(
    careRequests: MockCareRequestRepository(store),
    tracking: MockTrackingRepository(store),
    payments: MockPaymentRepository(store),
    reviews: MockReviewRepository(store),
  );
}

class MockPatientStore {
  MockPatientStore.seeded() {
    final now = DateTime.now();
    careRequests = [
      CareRequestDetail(
        id: 'care-active-1',
        patientName: 'Emma Johnson',
        careType: 'Post-surgery recovery visit',
        offeredBudget: 3200,
        status: 'on_the_way',
        patientVisibleStatus: 'on_the_way',
        preferredTime: now.add(const Duration(hours: 1)),
        durationHours: 3,
        locationText: 'House 12, Road 7, Dhanmondi, Dhaka',
        reviewStatus: 'pending',
        createdAt: now.subtract(const Duration(hours: 6)),
        updatedAt: now.subtract(const Duration(minutes: 12)),
        conditionNote: 'Follow-up after laparoscopic surgery. Needs dressing check and pain review.',
        finalPrice: 3600,
        adminNote: 'Priority evening visit approved.',
        reviewNote: 'Priority evening visit approved.',
        assignmentId: 'assignment-1',
        assignment: AssignmentSummary(
          id: 'assignment-1',
          doctorStatus: 'accepted',
          helperStatus: 'accepted',
          assignmentStatus: 'on_the_way',
          adminNote: 'Doctor and helper confirmed for same-day support.',
          doctor: const ProviderSummary(
            id: 'doctor-1',
            fullName: 'Dr. Sarah Islam',
            phone: '01710000000',
            role: 'doctor',
            verificationStatus: 'verified',
          ),
          helper: const ProviderSummary(
            id: 'helper-1',
            fullName: 'Rina Akter',
            phone: '01710000001',
            role: 'helper',
            verificationStatus: 'verified',
          ),
          latestLocation: TrackingSnapshot(
            providerId: 'doctor-1',
            latitude: 23.7462,
            longitude: 90.3768,
            accuracyMeters: 11,
            createdAt: now.subtract(const Duration(minutes: 3)),
          ),
        ),
      ),
      CareRequestDetail(
        id: 'care-complete-1',
        patientName: 'Emma Johnson',
        careType: 'Wound dressing and medication review',
        offeredBudget: 2600,
        status: 'completed',
        patientVisibleStatus: 'completed',
        preferredTime: now.subtract(const Duration(days: 2)),
        durationHours: 2,
        locationText: 'House 12, Road 7, Dhanmondi, Dhaka',
        reviewStatus: 'submitted',
        createdAt: now.subtract(const Duration(days: 3)),
        updatedAt: now.subtract(const Duration(days: 2)),
        conditionNote: 'Dressing change after discharge.',
        finalPrice: 3000,
        adminNote: 'Completed with stable vitals.',
        reviewNote: 'Completed with stable vitals.',
        assignmentId: 'assignment-2',
        assignment: AssignmentSummary(
          id: 'assignment-2',
          doctorStatus: 'accepted',
          helperStatus: 'accepted',
          assignmentStatus: 'completed',
          doctor: const ProviderSummary(
            id: 'doctor-2',
            fullName: 'Dr. Nabila Rahman',
            phone: '01710000002',
            role: 'doctor',
            verificationStatus: 'verified',
          ),
          helper: const ProviderSummary(
            id: 'helper-2',
            fullName: 'Sadia Jahan',
            phone: '01710000003',
            role: 'helper',
            verificationStatus: 'verified',
          ),
        ),
        payment: PaymentDetail(
          id: 'payment-1',
          careRequestId: 'care-complete-1',
          amount: 3000,
          method: 'mobile_banking',
          status: 'paid',
          transactionReference: 'TXN-88001',
          paidAt: now.subtract(const Duration(days: 2, hours: 2)),
          createdAt: now.subtract(const Duration(days: 2, hours: 3)),
          updatedAt: now.subtract(const Duration(days: 2, hours: 2)),
        ),
        review: ReviewDetail(
          id: 'review-1',
          careRequestId: 'care-complete-1',
          rating: 5,
          comment: 'The team was calm, timely, and very reassuring.',
          createdAt: now.subtract(const Duration(days: 2, hours: 1)),
        ),
      ),
      CareRequestDetail(
        id: 'care-complete-2',
        patientName: 'Emma Johnson',
        careType: 'Home doctor follow-up',
        offeredBudget: 2800,
        status: 'completed',
        patientVisibleStatus: 'completed',
        preferredTime: now.subtract(const Duration(days: 1)),
        durationHours: 2,
        locationText: 'House 12, Road 7, Dhanmondi, Dhaka',
        reviewStatus: 'pending',
        createdAt: now.subtract(const Duration(days: 2)),
        updatedAt: now.subtract(const Duration(days: 1)),
        conditionNote: 'Pain monitoring and medication adjustment.',
        finalPrice: 3300,
        adminNote: 'Payment pending confirmation.',
        reviewNote: 'Payment pending confirmation.',
        assignmentId: 'assignment-3',
        assignment: AssignmentSummary(
          id: 'assignment-3',
          doctorStatus: 'accepted',
          helperStatus: 'accepted',
          assignmentStatus: 'completed',
          doctor: const ProviderSummary(
            id: 'doctor-3',
            fullName: 'Dr. Tanvir Hasan',
            phone: '01710000004',
            role: 'doctor',
            verificationStatus: 'verified',
          ),
          helper: const ProviderSummary(
            id: 'helper-3',
            fullName: 'Nadia Sultana',
            phone: '01710000005',
            role: 'helper',
            verificationStatus: 'verified',
          ),
        ),
        payment: PaymentDetail(
          id: 'payment-2',
          careRequestId: 'care-complete-2',
          amount: 3300,
          method: 'cash',
          status: 'pending',
          transactionReference: null,
          paidAt: null,
          createdAt: now.subtract(const Duration(days: 1, hours: 4)),
          updatedAt: now.subtract(const Duration(days: 1, hours: 4)),
        ),
      ),
    ];
  }

  late List<CareRequestDetail> careRequests;

  CareRequestDetail? findCareRequest(String id) {
    for (final request in careRequests) {
      if (request.id == id) {
        return request;
      }
    }
    return null;
  }

  void upsert(CareRequestDetail detail) {
    careRequests = [
      detail,
      for (final item in careRequests)
        if (item.id != detail.id) item,
    ];
  }
}

class MockCareRequestRepository implements CareRequestRepository {
  const MockCareRequestRepository(this.store);

  final MockPatientStore store;

  @override
  Future<CareRequestDetail> createCareRequest(CareRequestDraft draft) async {
    final now = DateTime.now();
    final detail = CareRequestDetail(
      id: 'care-${now.microsecondsSinceEpoch}',
      patientName: draft.patientName,
      careType: draft.careType,
      offeredBudget: draft.offeredBudget,
      status: 'submitted',
      patientVisibleStatus: 'pending_review',
      preferredTime: draft.preferredTime,
      durationHours: draft.durationHours,
      locationText: draft.locationText,
      reviewStatus: 'pending',
      createdAt: now,
      updatedAt: now,
      conditionNote: draft.conditionNote,
      finalPrice: null,
      adminNote: 'Your request is waiting for medical review.',
      reviewNote: 'Your request is waiting for medical review.',
    );
    store.upsert(detail);
    return detail;
  }

  @override
  Future<CareRequestDetail> getCareRequest(String careRequestId) async {
    final request = store.findCareRequest(careRequestId);
    if (request == null) {
      throw Exception('Care request not found');
    }
    return request;
  }

  @override
  Future<List<CareRequestDetail>> listCareRequests() async {
    return store.careRequests;
  }
}

class MockTrackingRepository implements TrackingRepository {
  const MockTrackingRepository(this.store);

  final MockPatientStore store;

  @override
  Future<TrackingSnapshot?> getLatestTracking(String assignmentId) async {
    final matches = store.careRequests.where((item) => item.assignment?.id == assignmentId).toList(growable: false);
    final request = matches.isEmpty ? null : matches.first;
    return request?.assignment?.latestLocation;
  }
}

class MockPaymentRepository implements PaymentRepository {
  const MockPaymentRepository(this.store);

  final MockPatientStore store;

  @override
  Future<PaymentDetail> confirmPayment({
    required String careRequestId,
    required String method,
    String? transactionReference,
  }) async {
    final request = await MockCareRequestRepository(store).getCareRequest(careRequestId);
    final now = DateTime.now();
    final payment = PaymentDetail(
      id: request.payment?.id ?? 'payment-${now.microsecondsSinceEpoch}',
      careRequestId: careRequestId,
      amount: request.payment?.amount ?? request.finalPrice ?? request.offeredBudget,
      method: method,
      status: 'paid',
      transactionReference: transactionReference ?? 'TXN-${now.millisecondsSinceEpoch}',
      paidAt: now,
      createdAt: request.payment?.createdAt ?? now,
      updatedAt: now,
    );
    store.upsert(_copyRequest(request, payment: payment));
    return payment;
  }

  @override
  Future<PaymentDetail> createPayment({
    required String careRequestId,
    required String method,
  }) async {
    final request = await MockCareRequestRepository(store).getCareRequest(careRequestId);
    final now = DateTime.now();
    final payment = PaymentDetail(
      id: request.payment?.id ?? 'payment-${now.microsecondsSinceEpoch}',
      careRequestId: careRequestId,
      amount: request.finalPrice ?? request.offeredBudget,
      method: method,
      status: request.payment?.status ?? 'pending',
      transactionReference: request.payment?.transactionReference,
      paidAt: request.payment?.paidAt,
      createdAt: request.payment?.createdAt ?? now,
      updatedAt: now,
    );
    store.upsert(_copyRequest(request, payment: payment));
    return payment;
  }

  @override
  Future<PaymentDetail> getPayment(String careRequestId) async {
    final request = await MockCareRequestRepository(store).getCareRequest(careRequestId);
    final payment = request.payment;
    if (payment == null) {
      throw Exception('Payment not found');
    }
    return payment;
  }
}

class MockReviewRepository implements ReviewRepository {
  const MockReviewRepository(this.store);

  final MockPatientStore store;

  @override
  Future<ReviewDetail> createReview({
    required String careRequestId,
    required int rating,
    String? comment,
  }) async {
    final request = await MockCareRequestRepository(store).getCareRequest(careRequestId);
    final now = DateTime.now();
    final review = ReviewDetail(
      id: request.review?.id ?? 'review-${now.microsecondsSinceEpoch}',
      careRequestId: careRequestId,
      rating: rating,
      comment: comment,
      createdAt: now,
    );
    store.upsert(
      _copyRequest(
        request,
        review: review,
        reviewStatus: 'submitted',
      ),
    );
    return review;
  }

  @override
  Future<ReviewDetail?> getReview(String careRequestId) async {
    final request = await MockCareRequestRepository(store).getCareRequest(careRequestId);
    return request.review;
  }
}

CareRequestDetail _copyRequest(
  CareRequestDetail request, {
  PaymentDetail? payment,
  ReviewDetail? review,
  String? reviewStatus,
}) {
  return CareRequestDetail(
    id: request.id,
    patientName: request.patientName,
    careType: request.careType,
    offeredBudget: request.offeredBudget,
    status: request.status,
    patientVisibleStatus: request.patientVisibleStatus,
    preferredTime: request.preferredTime,
    durationHours: request.durationHours,
    locationText: request.locationText,
    reviewStatus: reviewStatus ?? request.reviewStatus,
    createdAt: request.createdAt,
    updatedAt: DateTime.now(),
    conditionNote: request.conditionNote,
    finalPrice: request.finalPrice,
    adminNote: request.adminNote,
    reviewNote: request.reviewNote,
    assignmentId: request.assignmentId,
    assignment: request.assignment,
    payment: payment ?? request.payment,
    review: review ?? request.review,
  );
}
