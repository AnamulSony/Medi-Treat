import 'package:flutter/foundation.dart';

import '../../data/models/patient_models.dart';
import '../../data/repositories/repository_interfaces.dart';

class PaymentController extends ChangeNotifier {
  PaymentController({
    required PaymentRepository paymentRepository,
    required CareRequestRepository careRequestRepository,
  })  : _paymentRepository = paymentRepository,
        _careRequestRepository = careRequestRepository;

  final PaymentRepository _paymentRepository;
  final CareRequestRepository _careRequestRepository;

  PaymentDetail? _payment;
  bool _isLoading = false;
  String? _errorMessage;

  PaymentDetail? get payment => _payment;
  bool get isLoading => _isLoading;
  String? get errorMessage => _errorMessage;

  Future<void> load(String careRequestId, {String method = 'cash'}) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      _payment = await _paymentRepository.getPayment(careRequestId);
    } catch (_) {
      try {
        await _careRequestRepository.getCareRequest(careRequestId);
        _payment = await _paymentRepository.createPayment(careRequestId: careRequestId, method: method);
      } catch (error) {
        _errorMessage = error.toString();
      }
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> confirm({
    required String careRequestId,
    required String method,
    String? transactionReference,
  }) async {
    _isLoading = true;
    _errorMessage = null;
    notifyListeners();
    try {
      _payment = await _paymentRepository.confirmPayment(
        careRequestId: careRequestId,
        method: method,
        transactionReference: transactionReference,
      );
      return true;
    } catch (error) {
      _errorMessage = error.toString();
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
