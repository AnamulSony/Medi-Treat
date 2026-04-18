import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../features/active/active_care_controller.dart';
import '../../features/history/history_controller.dart';
import '../../shared/widgets/common_widgets.dart';
import 'request_draft_controller.dart';

class RequestSummaryScreen extends StatelessWidget {
  const RequestSummaryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<RequestDraftController>();
    final draft = controller.draft;
    if (draft == null) {
      return Scaffold(
        body: SafeArea(
          child: AppPage(
            title: 'Request Summary',
            subtitle: 'No draft found.',
            showBackButton: true,
            children: [
              EmptyStateCard(
                title: 'Start your request first',
                subtitle: 'Fill in the care request form and we will bring the details here for final confirmation.',
                buttonLabel: 'Go To Form',
                onPressed: () => context.go('/request/new'),
              ),
            ],
          ),
        ),
      );
    }

    return Scaffold(
      body: SafeArea(
        child: AppPage(
          title: 'Review Request',
          subtitle: 'Confirm the care, timing, address, and budget before sending it to admin review.',
          showBackButton: true,
          floatingFooter: PrimaryButton(
            label: 'Submit Request',
            isBusy: controller.isSubmitting,
            onPressed: () async {
              final result = await context.read<RequestDraftController>().submitDraft();
              if (!context.mounted || result == null) {
                return;
              }
              await context.read<ActiveCareController>().refresh();
              await context.read<HistoryController>().load();
              if (!context.mounted) {
                return;
              }
              context.go('/request/submitted/${result.id}');
            },
          ),
          children: [
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Patient request snapshot', style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 14),
                  InfoRow(label: 'Patient', value: draft.patientName),
                  InfoRow(label: 'Care type', value: draft.careType),
                  InfoRow(label: 'Time', value: _formatDateTime(draft.preferredTime)),
                  InfoRow(label: 'Duration', value: '${draft.durationHours} hours'),
                  InfoRow(label: 'Location', value: draft.locationText),
                  InfoRow(label: 'Budget', value: 'BDT ${draft.offeredBudget.toStringAsFixed(0)}'),
                  if (draft.conditionNote != null)
                    InfoRow(label: 'Condition', value: draft.conditionNote!),
                ],
              ),
            ),
            if (controller.errorMessage != null) ...[
              const SizedBox(height: 14),
              Text(
                controller.errorMessage!,
                style: Theme.of(context).textTheme.bodySmall?.copyWith(color: Theme.of(context).colorScheme.error),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

String _formatDateTime(DateTime value) {
  final hour = value.hour % 12 == 0 ? 12 : value.hour % 12;
  final minute = value.minute.toString().padLeft(2, '0');
  final suffix = value.hour >= 12 ? 'PM' : 'AM';
  return '${value.day}/${value.month}/${value.year} - $hour:$minute $suffix';
}
