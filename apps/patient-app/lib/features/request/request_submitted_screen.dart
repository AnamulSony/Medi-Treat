import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../features/active/active_care_controller.dart';
import '../../shared/widgets/common_widgets.dart';

class RequestSubmittedScreen extends StatelessWidget {
  const RequestSubmittedScreen({
    required this.careRequestId,
    super.key,
  });

  final String careRequestId;

  @override
  Widget build(BuildContext context) {
    final activeCare = context.watch<ActiveCareController>().activeCare;
    return Scaffold(
      body: SafeArea(
        child: AppPage(
          title: 'Request Submitted',
          subtitle: 'Your request is now in the admin review queue.',
          children: [
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.check_circle_rounded, color: Color(0xFF6C5CE7), size: 36),
                  const SizedBox(height: 14),
                  Text('We received your request.', style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 8),
                  Text(
                    'Admin will review condition details, pricing, and staffing. Once approved, you will see the doctor, helper, and live tracking here.',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(height: 16),
                  InfoRow(label: 'Reference', value: careRequestId),
                  if (activeCare != null) InfoRow(label: 'Current status', value: activeCare.patientVisibleStatus),
                ],
              ),
            ),
            const SizedBox(height: 16),
            PrimaryButton(
              label: 'Go To Active Care',
              onPressed: () => context.go('/active'),
            ),
            const SizedBox(height: 12),
            SecondaryButton(
              label: 'Back To Home',
              onPressed: () => context.go('/'),
            ),
          ],
        ),
      ),
    );
  }
}
