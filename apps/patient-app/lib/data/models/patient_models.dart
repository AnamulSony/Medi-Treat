class CareRequestDraft {
  const CareRequestDraft({
    required this.patientName,
    required this.careType,
    required this.preferredTime,
    required this.durationHours,
    required this.locationText,
    required this.offeredBudget,
    this.conditionNote,
  });

  final String patientName;
  final String careType;
  final DateTime preferredTime;
  final int durationHours;
  final String locationText;
  final double offeredBudget;
  final String? conditionNote;

  Map<String, dynamic> toJson() {
    return {
      'patient_name': patientName,
      'care_type': careType,
      'preferred_time': preferredTime.toUtc().toIso8601String(),
      'duration_hours': durationHours,
      'location_text': locationText,
      'offered_budget': offeredBudget,
      'condition_note': conditionNote,
    };
  }
}

class ProviderSummary {
  const ProviderSummary({
    required this.id,
    required this.fullName,
    required this.phone,
    required this.role,
    this.verificationStatus,
  });

  final String id;
  final String fullName;
  final String phone;
  final String role;
  final String? verificationStatus;

  factory ProviderSummary.fromJson(Map<String, dynamic> json) {
    return ProviderSummary(
      id: json['id'] as String,
      fullName: json['full_name'] as String? ?? 'Assigned provider',
      phone: json['phone'] as String? ?? 'Unavailable',
      role: json['role'] as String? ?? 'provider',
      verificationStatus: json['verification_status'] as String?,
    );
  }
}

class TrackingSnapshot {
  const TrackingSnapshot({
    required this.providerId,
    required this.latitude,
    required this.longitude,
    required this.createdAt,
    this.accuracyMeters,
  });

  final String providerId;
  final double latitude;
  final double longitude;
  final double? accuracyMeters;
  final DateTime createdAt;

  factory TrackingSnapshot.fromJson(Map<String, dynamic> json) {
    return TrackingSnapshot(
      providerId: json['provider_id'] as String,
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      accuracyMeters: (json['accuracy_meters'] as num?)?.toDouble(),
      createdAt: DateTime.parse(json['created_at'] as String).toLocal(),
    );
  }
}

class AssignmentSummary {
  const AssignmentSummary({
    required this.id,
    required this.doctorStatus,
    required this.helperStatus,
    required this.assignmentStatus,
    required this.doctor,
    required this.helper,
    this.adminNote,
    this.latestLocation,
  });

  final String id;
  final String doctorStatus;
  final String helperStatus;
  final String assignmentStatus;
  final String? adminNote;
  final ProviderSummary doctor;
  final ProviderSummary helper;
  final TrackingSnapshot? latestLocation;

  factory AssignmentSummary.fromJson(Map<String, dynamic> json) {
    return AssignmentSummary(
      id: json['id'] as String,
      doctorStatus: json['doctor_status'] as String? ?? 'pending',
      helperStatus: json['helper_status'] as String? ?? 'pending',
      assignmentStatus: json['assignment_status'] as String? ?? 'assigned',
      adminNote: json['admin_note'] as String?,
      doctor: ProviderSummary.fromJson(json['doctor'] as Map<String, dynamic>),
      helper: ProviderSummary.fromJson(json['helper'] as Map<String, dynamic>),
      latestLocation: json['latest_location'] == null
          ? null
          : TrackingSnapshot.fromJson(json['latest_location'] as Map<String, dynamic>),
    );
  }
}

class PaymentDetail {
  const PaymentDetail({
    required this.id,
    required this.careRequestId,
    required this.amount,
    required this.method,
    required this.status,
    required this.createdAt,
    required this.updatedAt,
    this.transactionReference,
    this.paidAt,
  });

  final String id;
  final String careRequestId;
  final double amount;
  final String method;
  final String status;
  final String? transactionReference;
  final DateTime? paidAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  factory PaymentDetail.fromJson(Map<String, dynamic> json) {
    return PaymentDetail(
      id: json['id'] as String,
      careRequestId: json['care_request_id'] as String,
      amount: _toDouble(json['amount']),
      method: json['method'] as String? ?? 'cash',
      status: json['status'] as String? ?? 'pending',
      transactionReference: json['transaction_reference'] as String?,
      paidAt: json['paid_at'] == null ? null : DateTime.parse(json['paid_at'] as String).toLocal(),
      createdAt: DateTime.parse(json['created_at'] as String).toLocal(),
      updatedAt: DateTime.parse(json['updated_at'] as String).toLocal(),
    );
  }
}

class ReviewDetail {
  const ReviewDetail({
    required this.id,
    required this.careRequestId,
    required this.rating,
    required this.createdAt,
    this.comment,
  });

  final String id;
  final String careRequestId;
  final int rating;
  final String? comment;
  final DateTime createdAt;

  factory ReviewDetail.fromJson(Map<String, dynamic> json) {
    return ReviewDetail(
      id: json['id'] as String,
      careRequestId: json['care_request_id'] as String,
      rating: json['rating'] as int,
      comment: json['comment'] as String?,
      createdAt: DateTime.parse(json['created_at'] as String).toLocal(),
    );
  }
}

class CareRequestDetail {
  const CareRequestDetail({
    required this.id,
    required this.patientName,
    required this.careType,
    required this.offeredBudget,
    required this.status,
    required this.patientVisibleStatus,
    required this.preferredTime,
    required this.durationHours,
    required this.locationText,
    required this.reviewStatus,
    required this.createdAt,
    required this.updatedAt,
    this.conditionNote,
    this.finalPrice,
    this.adminNote,
    this.reviewNote,
    this.assignmentId,
    this.assignment,
    this.payment,
    this.review,
  });

  final String id;
  final String patientName;
  final String careType;
  final double offeredBudget;
  final String status;
  final String patientVisibleStatus;
  final DateTime preferredTime;
  final int durationHours;
  final String locationText;
  final String reviewStatus;
  final DateTime createdAt;
  final DateTime updatedAt;
  final String? conditionNote;
  final double? finalPrice;
  final String? adminNote;
  final String? reviewNote;
  final String? assignmentId;
  final AssignmentSummary? assignment;
  final PaymentDetail? payment;
  final ReviewDetail? review;

  bool get isActive => !{'completed', 'rejected', 'cancelled'}.contains(patientVisibleStatus);
  bool get isCompleted => patientVisibleStatus == 'completed';

  factory CareRequestDetail.fromJson(Map<String, dynamic> json) {
    return CareRequestDetail(
      id: json['id'] as String,
      patientName: json['patient_name'] as String,
      careType: json['care_type'] as String,
      offeredBudget: _toDouble(json['offered_budget']),
      status: json['status'] as String,
      patientVisibleStatus: json['patient_visible_status'] as String? ?? json['status'] as String,
      preferredTime: DateTime.parse(json['preferred_time'] as String).toLocal(),
      durationHours: json['duration_hours'] as int,
      locationText: json['location_text'] as String,
      reviewStatus: json['review_status'] as String? ?? 'pending',
      createdAt: DateTime.parse(json['created_at'] as String).toLocal(),
      updatedAt: DateTime.parse(json['updated_at'] as String).toLocal(),
      conditionNote: json['condition_note'] as String?,
      finalPrice: json['final_price'] == null ? null : _toDouble(json['final_price']),
      adminNote: json['admin_note'] as String?,
      reviewNote: json['review_note'] as String?,
      assignmentId: json['assignment_id'] as String?,
      assignment: json['assignment'] == null
          ? null
          : AssignmentSummary.fromJson(json['assignment'] as Map<String, dynamic>),
      payment: json['payment'] == null ? null : PaymentDetail.fromJson(json['payment'] as Map<String, dynamic>),
      review: json['review'] == null ? null : ReviewDetail.fromJson(json['review'] as Map<String, dynamic>),
    );
  }
}

double _toDouble(Object value) {
  if (value is num) {
    return value.toDouble();
  }
  return double.parse(value.toString());
}
