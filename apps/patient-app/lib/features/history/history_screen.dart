import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../shared/widgets/common_widgets.dart';
import 'history_controller.dart';

class HistoryScreen extends StatelessWidget {
  const HistoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<HistoryController>();
    return AppPage(
      title: 'Visit History',
      subtitle: 'See completed visits, pricing, payment status, and patient feedback.',
      children: [
        if (controller.isLoading)
          const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
        else if (controller.history.isEmpty)
          const EmptyStateCard(
            title: 'No completed services yet',
            subtitle: 'Finished visits will appear here with payment and review details.',
          )
        else
          ...controller.history.map(
            (item) => Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(child: Text(item.careType, style: Theme.of(context).textTheme.titleMedium)),
                        StatusChip(status: item.patientVisibleStatus),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(item.locationText, style: Theme.of(context).textTheme.bodySmall),
                    const SizedBox(height: 8),
                    Text(
                      'Payment: ${item.payment?.status ?? 'not created'} - Review: ${item.reviewStatus}',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                    const SizedBox(height: 14),
                    PrimaryButton(
                      label: 'Open Details',
                      onPressed: () => context.push('/history/${item.id}'),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}
