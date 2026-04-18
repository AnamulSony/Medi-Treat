import 'api_repositories.dart';
import 'mock_repositories.dart';
import 'repository_interfaces.dart';

PatientRepositoryBundle createPatientRepositoryBundle() {
  const baseUrl = String.fromEnvironment('API_BASE_URL');
  if (baseUrl.isEmpty) {
    return createMockRepositoryBundle();
  }
  return createApiRepositoryBundle(baseUrl: baseUrl);
}
