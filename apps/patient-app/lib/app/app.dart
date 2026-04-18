import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/repositories/repository_interfaces.dart';
import '../data/repositories/repository_providers.dart';
import '../features/active/active_care_controller.dart';
import '../features/history/history_controller.dart';
import '../features/payment/payment_controller.dart';
import '../features/request/request_draft_controller.dart';
import '../shared/theme/app_theme.dart';
import 'router.dart';

class MediTreatPatientApp extends StatefulWidget {
  const MediTreatPatientApp({super.key});

  @override
  State<MediTreatPatientApp> createState() => _MediTreatPatientAppState();
}

class _MediTreatPatientAppState extends State<MediTreatPatientApp> {
  late final PatientRepositoryBundle _bundle;
  late final AppRouter _router;

  @override
  void initState() {
    super.initState();
    _bundle = createPatientRepositoryBundle();
    _router = AppRouter();
  }

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        Provider<CareRequestRepository>.value(value: _bundle.careRequests),
        Provider<TrackingRepository>.value(value: _bundle.tracking),
        Provider<PaymentRepository>.value(value: _bundle.payments),
        Provider<ReviewRepository>.value(value: _bundle.reviews),
        ChangeNotifierProvider(
          create: (context) => RequestDraftController(
            careRequestRepository: context.read<CareRequestRepository>(),
          ),
        ),
        ChangeNotifierProvider(
          create: (context) => ActiveCareController(
            careRequestRepository: context.read<CareRequestRepository>(),
            trackingRepository: context.read<TrackingRepository>(),
          )..load(),
        ),
        ChangeNotifierProvider(
          create: (context) => PaymentController(
            paymentRepository: context.read<PaymentRepository>(),
            careRequestRepository: context.read<CareRequestRepository>(),
          ),
        ),
        ChangeNotifierProvider(
          create: (context) => HistoryController(
            careRequestRepository: context.read<CareRequestRepository>(),
          )..load(),
        ),
      ],
      child: MaterialApp.router(
        debugShowCheckedModeBanner: false,
        title: 'Medi Treat',
        theme: buildAppTheme(),
        routerConfig: _router.config,
      ),
    );
  }
}
