import '../models/patient_models.dart';

abstract class CareRequestRepository {
  Future<List<CareRequestDetail>> listCareRequests();
  Future<CareRequestDetail> getCareRequest(String careRequestId);
  Future<CareRequestDetail> createCareRequest(CareRequestDraft draft);
}

abstract class TrackingRepository {
  Future<TrackingSnapshot?> getLatestTracking(String assignmentId);
}

abstract class PaymentRepository {
  Future<PaymentDetail> getPayment(String careRequestId);
  Future<PaymentDetail> createPayment({
    required String careRequestId,
    required String method,
  });
  Future<PaymentDetail> confirmPayment({
    required String careRequestId,
    required String method,
    String? transactionReference,
  });
}

abstract class ReviewRepository {
  Future<ReviewDetail?> getReview(String careRequestId);
  Future<ReviewDetail> createReview({
    required String careRequestId,
    required int rating,
    String? comment,
  });
}

class PatientRepositoryBundle {
  const PatientRepositoryBundle({
    required this.careRequests,
    required this.tracking,
    required this.payments,
    required this.reviews,
  });

  final CareRequestRepository careRequests;
  final TrackingRepository tracking;
  final PaymentRepository payments;
  final ReviewRepository reviews;
}
