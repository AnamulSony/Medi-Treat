import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../data/models/patient_models.dart';
import '../../shared/widgets/common_widgets.dart';
import 'history_controller.dart';

class RequestHistoryDetailScreen extends StatelessWidget {
  const RequestHistoryDetailScreen({
    required this.careRequestId,
    super.key,
  });

  final String careRequestId;

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<CareRequestDetail?>(
      future: context.read<HistoryController>().findById(careRequestId),
      builder: (context, snapshot) {
        final request = snapshot.data;
        return Scaffold(
          body: SafeArea(
            child: AppPage(
              title: 'Visit Summary',
              subtitle: 'Review service details, payment state, and final feedback.',
              showBackButton: true,
              children: [
                if (snapshot.connectionState != ConnectionState.done)
                  const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
                else if (request == null)
                  const EmptyStateCard(
                    title: 'Visit not found',
                    subtitle: 'We could not load this service summary right now.',
                  )
                else ...[
                  GlassCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(child: Text(request.careType, style: Theme.of(context).textTheme.titleLarge)),
                            StatusChip(status: request.patientVisibleStatus),
                          ],
                        ),
                        const SizedBox(height: 14),
                        InfoRow(label: 'Patient', value: request.patientName),
                        InfoRow(label: 'Location', value: request.locationText),
                        InfoRow(label: 'Scheduled', value: _formatDateTime(request.preferredTime)),
                        InfoRow(label: 'Price', value: 'BDT ${(request.finalPrice ?? request.offeredBudget).toStringAsFixed(0)}'),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  if (request.assignment != null) ...[
                    TeamMemberCard(member: request.assignment!.doctor, roleLabel: 'Doctor'),
                    const SizedBox(height: 12),
                    TeamMemberCard(member: request.assignment!.helper, roleLabel: 'Helper'),
                    const SizedBox(height: 16),
                  ],
                  if (request.payment != null)
                    GlassCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Payment', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 14),
                          InfoRow(label: 'Status', value: request.payment!.status),
                          InfoRow(label: 'Method', value: request.payment!.method),
                          if (request.payment!.transactionReference != null)
                            InfoRow(label: 'Reference', value: request.payment!.transactionReference!),
                        ],
                      ),
                    ),
                  if (request.payment?.status != 'paid') ...[
                    const SizedBox(height: 16),
                    PrimaryButton(
                      label: 'Confirm Payment',
                      onPressed: () => context.push('/payment/${request.id}'),
                    ),
                  ],
                  if (request.payment?.status == 'paid' && request.review == null) ...[
                    const SizedBox(height: 16),
                    PrimaryButton(
                      label: 'Leave Review',
                      onPressed: () => context.push('/review/${request.id}'),
                    ),
                  ],
                  if (request.review != null) ...[
                    const SizedBox(height: 16),
                    GlassCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Review', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 14),
                          Text('Rating: ${request.review!.rating}/5', style: Theme.of(context).textTheme.bodyMedium),
                          if (request.review!.comment != null) ...[
                            const SizedBox(height: 8),
                            Text(request.review!.comment!, style: Theme.of(context).textTheme.bodySmall),
                          ],
                        ],
                      ),
                    ),
                  ],
                ],
              ],
            ),
          ),
        );
      },
    );
  }
}

String _formatDateTime(DateTime value) {
  final hour = value.hour % 12 == 0 ? 12 : value.hour % 12;
  final minute = value.minute.toString().padLeft(2, '0');
  final suffix = value.hour >= 12 ? 'PM' : 'AM';
  return '${value.day}/${value.month}/${value.year} - $hour:$minute $suffix';
}
