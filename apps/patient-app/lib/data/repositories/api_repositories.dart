import 'dart:convert';
import 'dart:io';

import '../models/patient_models.dart';
import 'repository_interfaces.dart';

PatientRepositoryBundle createApiRepositoryBundle({required String baseUrl}) {
  final client = ApiClient(baseUrl: baseUrl);
  return PatientRepositoryBundle(
    careRequests: ApiCareRequestRepository(client: client),
    tracking: ApiTrackingRepository(client: client),
    payments: ApiPaymentRepository(client: client),
    reviews: ApiReviewRepository(client: client),
  );
}

class ApiClient {
  ApiClient({required this.baseUrl}) : _httpClient = HttpClient();

  final String baseUrl;
  final HttpClient _httpClient;

  Uri _uri(String path) => Uri.parse('$baseUrl$path');

  Future<dynamic> get(String path) async {
    final request = await _httpClient.getUrl(_uri(path));
    final response = await request.close();
    return _decodeResponse(response);
  }

  Future<dynamic> post(String path, Map<String, dynamic> body) async {
    final request = await _httpClient.postUrl(_uri(path));
    request.headers.set(HttpHeaders.contentTypeHeader, 'application/json');
    request.write(jsonEncode(body));
    final response = await request.close();
    return _decodeResponse(response);
  }

  Future<dynamic> _decodeResponse(HttpClientResponse response) async {
    final responseBody = await utf8.decoder.bind(response).join();
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return jsonDecode(responseBody);
    }
    throw Exception('API ${response.statusCode}: $responseBody');
  }
}

class ApiCareRequestRepository implements CareRequestRepository {
  const ApiCareRequestRepository({required this.client});

  final ApiClient client;

  @override
  Future<CareRequestDetail> createCareRequest(CareRequestDraft draft) async {
    final json = await client.post('/api/v1/care-requests', draft.toJson()) as Map<String, dynamic>;
    final detail = await getCareRequest(json['id'] as String);
    return detail;
  }

  @override
  Future<CareRequestDetail> getCareRequest(String careRequestId) async {
    final json = await client.get('/api/v1/care-requests/$careRequestId') as Map<String, dynamic>;
    return CareRequestDetail.fromJson(json);
  }

  @override
  Future<List<CareRequestDetail>> listCareRequests() async {
    final json = await client.get('/api/v1/care-requests') as List<dynamic>;
    return json
        .cast<Map<String, dynamic>>()
        .map(CareRequestDetail.fromJson)
        .toList(growable: false);
  }
}

class ApiTrackingRepository implements TrackingRepository {
  const ApiTrackingRepository({required this.client});

  final ApiClient client;

  @override
  Future<TrackingSnapshot?> getLatestTracking(String assignmentId) async {
    try {
      final json = await client.get('/api/v1/tracking/assignments/$assignmentId/locations/latest')
          as Map<String, dynamic>;
      return TrackingSnapshot.fromJson(json);
    } catch (_) {
      return null;
    }
  }
}

class ApiPaymentRepository implements PaymentRepository {
  const ApiPaymentRepository({required this.client});

  final ApiClient client;

  @override
  Future<PaymentDetail> confirmPayment({
    required String careRequestId,
    required String method,
    String? transactionReference,
  }) async {
    final json = await client.post(
      '/api/v1/payments/$careRequestId/confirm',
      {
        'method': method,
        'transaction_reference': transactionReference,
      },
    ) as Map<String, dynamic>;
    return PaymentDetail.fromJson(json);
  }

  @override
  Future<PaymentDetail> createPayment({
    required String careRequestId,
    required String method,
  }) async {
    final json = await client.post(
      '/api/v1/payments',
      {
        'care_request_id': careRequestId,
        'method': method,
      },
    ) as Map<String, dynamic>;
    return PaymentDetail.fromJson(json);
  }

  @override
  Future<PaymentDetail> getPayment(String careRequestId) async {
    final json = await client.get('/api/v1/payments/$careRequestId') as Map<String, dynamic>;
    return PaymentDetail.fromJson(json);
  }
}

class ApiReviewRepository implements ReviewRepository {
  const ApiReviewRepository({required this.client});

  final ApiClient client;

  @override
  Future<ReviewDetail> createReview({
    required String careRequestId,
    required int rating,
    String? comment,
  }) async {
    final json = await client.post(
      '/api/v1/reviews',
      {
        'care_request_id': careRequestId,
        'rating': rating,
        'comment': comment,
      },
    ) as Map<String, dynamic>;
    return ReviewDetail.fromJson(json);
  }

  @override
  Future<ReviewDetail?> getReview(String careRequestId) async {
    try {
      final json = await client.get('/api/v1/reviews/$careRequestId') as Map<String, dynamic>;
      return ReviewDetail.fromJson(json);
    } catch (_) {
      return null;
    }
  }
}
