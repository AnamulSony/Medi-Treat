import 'dart:async';

import 'package:flutter/foundation.dart';

import '../../data/models/patient_models.dart';
import '../../data/repositories/repository_interfaces.dart';

class ActiveCareController extends ChangeNotifier {
  ActiveCareController({
    required CareRequestRepository careRequestRepository,
    required TrackingRepository trackingRepository,
  })  : _careRequestRepository = careRequestRepository,
        _trackingRepository = trackingRepository;

  final CareRequestRepository _careRequestRepository;
  final TrackingRepository _trackingRepository;

  CareRequestDetail? _activeCare;
  bool _isLoading = false;
  String? _errorMessage;
  Timer? _pollingTimer;

  CareRequestDetail? get activeCare => _activeCare;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  Future<void> load() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final requests = await _careRequestRepository.listCareRequests();
      final activeCandidates = requests.where((item) => item.isActive).toList(growable: false);
      final active = activeCandidates.isEmpty ? null : activeCandidates.first;
      if (active != null && active.assignmentId != null) {
        final latestTracking = await _trackingRepository.getLatestTracking(active.assignmentId!);
        _activeCare = latestTracking == null ? active : _mergeTracking(active, latestTracking);
      } else {
        _activeCare = active;
      }
      _startPolling();
    } catch (error) {
      _errorMessage = error.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> refresh() => load();

  void _startPolling() {
    _pollingTimer ??= Timer.periodic(const Duration(seconds: 20), (_) async {
      try {
        final requests = await _careRequestRepository.listCareRequests();
        final activeCandidates = requests.where((item) => item.isActive).toList(growable: false);
        final active = activeCandidates.isEmpty ? null : activeCandidates.first;
        if (active != null && active.assignmentId != null) {
          final latestTracking = await _trackingRepository.getLatestTracking(active.assignmentId!);
          _activeCare = latestTracking == null ? active : _mergeTracking(active, latestTracking);
        } else {
          _activeCare = active;
        }
        notifyListeners();
      } catch (_) {
        // Keep the latest successful state instead of disrupting the patient.
      }
    });
  }

  CareRequestDetail _mergeTracking(CareRequestDetail request, TrackingSnapshot latestTracking) {
    final assignment = request.assignment;
    if (assignment == null) {
      return request;
    }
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
      reviewStatus: request.reviewStatus,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
      conditionNote: request.conditionNote,
      finalPrice: request.finalPrice,
      adminNote: request.adminNote,
      reviewNote: request.reviewNote,
      assignmentId: request.assignmentId,
      assignment: AssignmentSummary(
        id: assignment.id,
        doctorStatus: assignment.doctorStatus,
        helperStatus: assignment.helperStatus,
        assignmentStatus: assignment.assignmentStatus,
        adminNote: assignment.adminNote,
        doctor: assignment.doctor,
        helper: assignment.helper,
        latestLocation: latestTracking,
      ),
      payment: request.payment,
      review: request.review,
    );
  }

  @override
  void dispose() {
    _pollingTimer?.cancel();
    super.dispose();
  }
}
