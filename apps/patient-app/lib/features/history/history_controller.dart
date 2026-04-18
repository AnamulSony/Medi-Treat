import 'package:flutter/foundation.dart';

import '../../data/models/patient_models.dart';
import '../../data/repositories/repository_interfaces.dart';

class HistoryController extends ChangeNotifier {
  HistoryController({required CareRequestRepository careRequestRepository})
      : _careRequestRepository = careRequestRepository;

  final CareRequestRepository _careRequestRepository;

  List<CareRequestDetail> _history = const [];
  bool _isLoading = false;
  String? _errorMessage;

  List<CareRequestDetail> get history => _history;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  Future<void> load() async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      final requests = await _careRequestRepository.listCareRequests();
      _history = requests.where((item) => !item.isActive).toList(growable: false);
    } catch (error) {
      _errorMessage = error.toString();
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<CareRequestDetail?> findById(String careRequestId) async {
    try {
      return await _careRequestRepository.getCareRequest(careRequestId);
    } catch (_) {
      return null;
    }
  }
}
