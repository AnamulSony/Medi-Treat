import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../data/models/patient_models.dart';
import '../../features/active/active_care_controller.dart';
import '../../features/history/history_controller.dart';
import '../../shared/widgets/common_widgets.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final activeController = context.watch<ActiveCareController>();
    final historyController = context.watch<HistoryController>();
    final activeCare = activeController.activeCare;
    final latestHistory = historyController.history.isEmpty ? null : historyController.history.first;

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
      children: [
        const _HomeHeader(),
        const SizedBox(height: 16),
        _HeroStoryCard(activeCare: activeCare),
        const SizedBox(height: 16),
        const _SearchCard(),
        const SizedBox(height: 22),
        const Text('Curated Services', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Color(0xFF2A2440))),
        const SizedBox(height: 12),
        _ServiceFeatureCard(activeCare: activeCare),
        const SizedBox(height: 18),
        if (latestHistory != null) ...[
          const Text('Recent Recovery', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: Color(0xFF2A2440))),
          const SizedBox(height: 12),
          _RecentHistoryCard(careRequest: latestHistory),
          const SizedBox(height: 18),
        ],
        GlassCard(
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: const Color(0xFFF0EDFF),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: const Icon(Icons.support_agent_rounded, color: Color(0xFF6C5CE7)),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Need quick support?', style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 4),
                    Text(
                      'Update timing, location, or payment questions with our care coordination team.',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _HomeHeader extends StatelessWidget {
  const _HomeHeader();

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Row(
            children: [
              Container(
                width: 42,
                height: 42,
                decoration: BoxDecoration(
                  color: const Color(0xFF2A2440),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: const Icon(Icons.local_hospital_rounded, color: Colors.white),
              ),
              const SizedBox(width: 12),
              Text(
                'Aura Medical',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      color: const Color(0xFF6C5CE7),
                    ),
              ),
            ],
          ),
        ),
        Container(
          width: 42,
          height: 42,
          decoration: BoxDecoration(
            color: const Color(0xFFF3F0FF),
            borderRadius: BorderRadius.circular(14),
          ),
          child: const Icon(Icons.notifications_none_rounded, color: Color(0xFF6C5CE7)),
        ),
      ],
    );
  }
}

class _HeroStoryCard extends StatelessWidget {
  const _HeroStoryCard({required this.activeCare});

  final CareRequestDetail? activeCare;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(22, 18, 18, 18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(32),
        boxShadow: const [
          BoxShadow(
            color: Color(0x126C5CE7),
            blurRadius: 24,
            offset: Offset(0, 10),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                'PATIENT EXCELLENCE SERIES',
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      letterSpacing: 2,
                      color: const Color(0xFF6C5CE7),
                      fontWeight: FontWeight.w700,
                    ),
              ),
              const Spacer(),
              Container(
                width: 18,
                height: 4,
                decoration: BoxDecoration(
                  color: const Color(0xFF6C5CE7),
                  borderRadius: BorderRadius.circular(999),
                ),
              ),
              const SizedBox(width: 6),
              Container(
                width: 4,
                height: 4,
                decoration: const BoxDecoration(
                  color: Color(0xFFC9C3E8),
                  shape: BoxShape.circle,
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.only(right: 14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Our Excellence Story: Emma\'s Recovery',
                        style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontSize: 20),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        activeCare == null
                            ? 'How Aura\'s remote post-surgery care helped Emma return to marathon running in record time.'
                            : 'Emma\'s recovery stayed organized with live team tracking, approved pricing, and structured home care updates.',
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(fontSize: 14),
                      ),
                      const SizedBox(height: 18),
                      FilledButton(
                        style: FilledButton.styleFrom(
                          backgroundColor: const Color(0xFF6C5CE7),
                          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 22),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(18),
                          ),
                        ),
                        onPressed: () => context.push(activeCare == null ? '/request/new' : '/active'),
                        child: Text(activeCare == null ? 'Read Story' : 'Track Visit'),
                      ),
                    ],
                  ),
                ),
              ),
              Container(
                width: 108,
                height: 116,
                decoration: BoxDecoration(
                  color: const Color(0xFFD9D6E6),
                  borderRadius: BorderRadius.circular(22),
                ),
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    Center(
                      child: Container(
                        width: 74,
                        height: 74,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(color: Colors.white.withValues(alpha: 0.55), width: 2),
                        ),
                        child: Icon(
                          activeCare == null ? Icons.person_outline_rounded : Icons.favorite_outline_rounded,
                          color: Colors.white.withValues(alpha: 0.8),
                          size: 38,
                        ),
                      ),
                    ),
                    Align(
                      alignment: Alignment.bottomCenter,
                      child: Container(
                        height: 34,
                        decoration: const BoxDecoration(
                          color: Color(0xFFC9C7CF),
                          borderRadius: BorderRadius.only(
                            bottomLeft: Radius.circular(22),
                            bottomRight: Radius.circular(22),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SearchCard extends StatelessWidget {
  const _SearchCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 17),
      decoration: BoxDecoration(
        color: const Color(0xFFF1EEFB),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          const Icon(Icons.search_rounded, color: Color(0xFF8E88A8)),
          const SizedBox(width: 12),
          Text(
            'Search services or specialists...',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: const Color(0xFF9A94B0),
                ),
          ),
        ],
      ),
    );
  }
}

class _ServiceFeatureCard extends StatelessWidget {
  const _ServiceFeatureCard({required this.activeCare});

  final CareRequestDetail? activeCare;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(22, 20, 22, 18),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFE5E1FF), Color(0xFFF1EEFF)],
        ),
        borderRadius: BorderRadius.circular(28),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Post-Surgery\nCare',
                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontSize: 18),
                ),
              ),
              Container(
                width: 58,
                height: 58,
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.5),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: const Icon(Icons.local_hospital_rounded, color: Color(0xFF6C5CE7)),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            'Dedicated recovery tracking, medication reminders, and specialist coordination.',
            style: Theme.of(context).textTheme.bodySmall,
          ),
          const SizedBox(height: 18),
          Row(
            children: const [
              Expanded(
                child: _MiniServiceChip(
                  icon: Icons.monitor_heart_outlined,
                  label: 'Daily check-in',
                ),
              ),
              SizedBox(width: 10),
              Expanded(
                child: _MiniServiceChip(
                  icon: Icons.medication_outlined,
                  label: 'Medication care',
                ),
              ),
            ],
          ),
          if (activeCare != null) ...[
            const SizedBox(height: 18),
            InkWell(
              borderRadius: BorderRadius.circular(24),
              onTap: () => context.go('/active'),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(
                    colors: [Color(0xFF6C5CE7), Color(0xFF7B68EE)],
                  ),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x246C5CE7),
                      blurRadius: 24,
                      offset: Offset(0, 10),
                    ),
                  ],
                ),
                child: Row(
                  children: [
                    const CircleAvatar(
                      radius: 5,
                      backgroundColor: Colors.white,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Check-up in progress',
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                              color: Colors.white,
                              fontWeight: FontWeight.w600,
                            ),
                      ),
                    ),
                    Text(
                      activeCare.patientVisibleStatus == 'on_the_way' ? 'ETA 4 mins' : 'Open',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: const Color(0xFFE7E2FF),
                            fontWeight: FontWeight.w600,
                          ),
                    ),
                    const SizedBox(width: 8),
                    const Icon(Icons.chevron_right_rounded, color: Colors.white),
                  ],
                ),
              ),
            ),
          ] else ...[
            const SizedBox(height: 18),
            PrimaryButton(
              label: 'Start Request',
              onPressed: () => context.push('/request/new'),
            ),
          ],
        ],
      ),
    );
  }
}

class _MiniServiceChip extends StatelessWidget {
  const _MiniServiceChip({
    required this.icon,
    required this.label,
  });

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.8),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Row(
        children: [
          Icon(icon, size: 18, color: const Color(0xFF6C5CE7)),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              label,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: const Color(0xFF5E5875),
                    fontWeight: FontWeight.w600,
                  ),
            ),
          ),
        ],
      ),
    );
  }
}

class _RecentHistoryCard extends StatelessWidget {
  const _RecentHistoryCard({required this.careRequest});

  final CareRequestDetail careRequest;

  @override
  Widget build(BuildContext context) {
    return GlassCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(careRequest.careType, style: Theme.of(context).textTheme.titleMedium),
              ),
              StatusChip(status: careRequest.patientVisibleStatus),
            ],
          ),
          const SizedBox(height: 8),
          Text(_formatDateTime(careRequest.preferredTime), style: Theme.of(context).textTheme.bodySmall),
          const SizedBox(height: 14),
          PrimaryButton(
            label: 'View Visit Summary',
            onPressed: () => context.push('/history/${careRequest.id}'),
          ),
        ],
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
