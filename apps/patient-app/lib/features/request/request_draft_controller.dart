import 'package:flutter/foundation.dart';

import '../../data/models/patient_models.dart';
import '../../data/repositories/repository_interfaces.dart';

class RequestDraftController extends ChangeNotifier {
  RequestDraftController({required CareRequestRepository careRequestRepository})
      : _careRequestRepository = careRequestRepository;

  final CareRequestRepository _careRequestRepository;

  CareRequestDraft? _draft;
  bool _isSubmitting = false;
  String? _errorMessage;

  CareRequestDraft? get draft => _draft;
  bool get isSubmitting => _isSubmitting;
  String? get errorMessage => _errorMessage;

  void saveDraft(CareRequestDraft draft) {
    _draft = draft;
    _errorMessage = null;
    notifyListeners();
  }

  void clear() {
    _draft = null;
    _errorMessage = null;
    _isSubmitting = false;
    notifyListeners();
  }

  Future<CareRequestDetail?> submitDraft() async {
    if (_draft == null) {
      _errorMessage = 'Please complete the request form first.';
      notifyListeners();
      return null;
    }

    _isSubmitting = true;
    _errorMessage = null;
    notifyListeners();

    try {
      final response = await _careRequestRepository.createCareRequest(_draft!);
      _draft = null;
      return response;
    } catch (error) {
      _errorMessage = error.toString();
      return null;
    } finally {
      _isSubmitting = false;
      notifyListeners();
    }
  }
}
