import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../shared/widgets/common_widgets.dart';
import 'active_care_controller.dart';

class ActiveCareScreen extends StatelessWidget {
  const ActiveCareScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<ActiveCareController>();
    final care = controller.activeCare;
    return AppPage(
      title: 'Active Care',
      subtitle: 'Follow approval, assignment, arrival, and service completion from one place.',
      children: [
        if (controller.isLoading && care == null)
          const Center(child: Padding(padding: EdgeInsets.all(32), child: CircularProgressIndicator()))
        else if (care == null)
          EmptyStateCard(
            title: 'No active request',
            subtitle: 'Once a new request is submitted or a team is assigned, live progress will appear here.',
            buttonLabel: 'Create Request',
            onPressed: () => context.push('/request/new'),
          )
        else ...[
          GlassCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(child: Text(care.careType, style: Theme.of(context).textTheme.titleLarge)),
                    StatusChip(status: care.patientVisibleStatus),
                  ],
                ),
                const SizedBox(height: 14),
                InfoRow(label: 'Visit time', value: _formatDateTime(care.preferredTime)),
                InfoRow(label: 'Address', value: care.locationText),
                InfoRow(label: 'Duration', value: '${care.durationHours} hours'),
                if (care.adminNote != null) InfoRow(label: 'Admin note', value: care.adminNote!),
              ],
            ),
          ),
          const SizedBox(height: 16),
          PriceSummaryCard(offeredBudget: care.offeredBudget, finalPrice: care.finalPrice),
          const SizedBox(height: 16),
          if (care.assignment != null) ...[
            const SectionHeader(title: 'Assigned Team'),
            const SizedBox(height: 12),
            TeamMemberCard(member: care.assignment!.doctor, roleLabel: 'Doctor'),
            const SizedBox(height: 12),
            TeamMemberCard(member: care.assignment!.helper, roleLabel: 'Helper'),
            const SizedBox(height: 16),
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Live Tracking', style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 12),
                  Text(
                    care.assignment!.latestLocation == null
                        ? 'Location updates will appear when the team starts the trip.'
                        : 'Latest provider ping received at ${_formatDateTime(care.assignment!.latestLocation!.createdAt)}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(height: 14),
                  Container(
                    height: 180,
                    width: double.infinity,
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(
                        colors: [Color(0xFFE9E5FF), Color(0xFFF8F6FF)],
                      ),
                      borderRadius: BorderRadius.circular(24),
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Icons.location_on_rounded, size: 36, color: Color(0xFF6C5CE7)),
                        const SizedBox(height: 12),
                        Text(
                          care.assignment!.latestLocation == null
                              ? 'Waiting for trip to begin'
                              : 'Lat ${care.assignment!.latestLocation!.latitude.toStringAsFixed(4)} - Lng ${care.assignment!.latestLocation!.longitude.toStringAsFixed(4)}',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          care.patientVisibleStatus == 'on_the_way' ? 'Estimated arrival: 18 minutes' : 'Status updates refresh automatically',
                          style: Theme.of(context).textTheme.bodySmall,
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
          ],
          ServiceTimeline(currentStatus: care.patientVisibleStatus),
        ],
      ],
    );
  }
}

String _formatDateTime(DateTime value) {
  final hour = value.hour % 12 == 0 ? 12 : value.hour % 12;
  final minute = value.minute.toString().padLeft(2, '0');
  final suffix = value.hour >= 12 ? 'PM' : 'AM';
  return '${value.day}/${value.month}/${value.year} - $hour:$minute $suffix';
}
