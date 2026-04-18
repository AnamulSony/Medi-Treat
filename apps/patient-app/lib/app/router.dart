import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../features/active/active_care_screen.dart';
import '../features/history/history_screen.dart';
import '../features/history/request_history_detail_screen.dart';
import '../features/home/home_screen.dart';
import '../features/payment/payment_screen.dart';
import '../features/profile/profile_screen.dart';
import '../features/request/request_form_screen.dart';
import '../features/request/request_submitted_screen.dart';
import '../features/request/request_summary_screen.dart';
import '../features/review/review_screen.dart';
import '../shared/widgets/app_scaffold.dart';

class AppRouter {
  late final GoRouter config = GoRouter(
    initialLocation: '/',
    routes: [
      ShellRoute(
        builder: (context, state, child) => AppScaffold(
          location: state.uri.toString(),
          child: child,
        ),
        routes: [
          GoRoute(
            path: '/',
            builder: (context, state) => const HomeScreen(),
          ),
          GoRoute(
            path: '/active',
            builder: (context, state) => const ActiveCareScreen(),
          ),
          GoRoute(
            path: '/history',
            builder: (context, state) => const HistoryScreen(),
          ),
          GoRoute(
            path: '/profile',
            builder: (context, state) => const ProfileScreen(),
          ),
        ],
      ),
      GoRoute(
        path: '/request/new',
        builder: (context, state) => const RequestFormScreen(),
      ),
      GoRoute(
        path: '/request/summary',
        builder: (context, state) => const RequestSummaryScreen(),
      ),
      GoRoute(
        path: '/request/submitted/:careRequestId',
        builder: (context, state) => RequestSubmittedScreen(
          careRequestId: state.pathParameters['careRequestId']!,
        ),
      ),
      GoRoute(
        path: '/payment/:careRequestId',
        builder: (context, state) => PaymentScreen(
          careRequestId: state.pathParameters['careRequestId']!,
        ),
      ),
      GoRoute(
        path: '/review/:careRequestId',
        builder: (context, state) => ReviewScreen(
          careRequestId: state.pathParameters['careRequestId']!,
        ),
      ),
      GoRoute(
        path: '/history/:careRequestId',
        builder: (context, state) => RequestHistoryDetailScreen(
          careRequestId: state.pathParameters['careRequestId']!,
        ),
      ),
    ],
  );
}
