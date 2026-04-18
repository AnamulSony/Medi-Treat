import 'package:flutter/material.dart';

import '../../shared/widgets/common_widgets.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return AppPage(
      title: 'Patient Profile',
      subtitle: 'Keep emergency contacts, care preferences, and recovery notes easy to reach.',
      children: [
        GlassCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Emma Johnson', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              Text('Primary family contact: +880 1712 345678', style: Theme.of(context).textTheme.bodySmall),
              const SizedBox(height: 8),
              Text('Preferred update method: In-app notifications', style: Theme.of(context).textTheme.bodySmall),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const EmptyStateCard(
          title: 'Profile tools can expand next',
          subtitle: 'V1 focuses on post-surgery care requests, tracking, payments, and feedback.',
        ),
      ],
    );
  }
}
