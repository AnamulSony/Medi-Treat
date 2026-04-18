import 'package:flutter/material.dart';

class StatusPresentation {
  const StatusPresentation({
    required this.label,
    required this.backgroundColor,
    required this.foregroundColor,
  });

  final String label;
  final Color backgroundColor;
  final Color foregroundColor;
}

StatusPresentation presentStatus(String status) {
  switch (status) {
    case 'pending_review':
    case 'submitted':
      return const StatusPresentation(
        label: 'Pending Review',
        backgroundColor: Color(0xFFF0EDFF),
        foregroundColor: Color(0xFF6C5CE7),
      );
    case 'approved':
      return const StatusPresentation(
        label: 'Approved',
        backgroundColor: Color(0xFFE2F6EA),
        foregroundColor: Color(0xFF167C4B),
      );
    case 'assigned':
      return const StatusPresentation(
        label: 'Team Assigned',
        backgroundColor: Color(0xFFE6F1FF),
        foregroundColor: Color(0xFF2A67B1),
      );
    case 'accepted':
      return const StatusPresentation(
        label: 'Accepted',
        backgroundColor: Color(0xFFE6F1FF),
        foregroundColor: Color(0xFF2A67B1),
      );
    case 'on_the_way':
      return const StatusPresentation(
        label: 'On The Way',
        backgroundColor: Color(0xFFFFF1D9),
        foregroundColor: Color(0xFF9E6500),
      );
    case 'arrived':
      return const StatusPresentation(
        label: 'Arrived',
        backgroundColor: Color(0xFFFDE7F2),
        foregroundColor: Color(0xFFB03B78),
      );
    case 'in_service':
      return const StatusPresentation(
        label: 'In Service',
        backgroundColor: Color(0xFFE8F8FF),
        foregroundColor: Color(0xFF0A6D8E),
      );
    case 'completed':
      return const StatusPresentation(
        label: 'Completed',
        backgroundColor: Color(0xFFE4F9F1),
        foregroundColor: Color(0xFF12754B),
      );
    case 'rejected':
      return const StatusPresentation(
        label: 'Rejected',
        backgroundColor: Color(0xFFFFE6EA),
        foregroundColor: Color(0xFFD94D65),
      );
    default:
      return const StatusPresentation(
        label: 'In Progress',
        backgroundColor: Color(0xFFF0EDFF),
        foregroundColor: Color(0xFF6C5CE7),
      );
  }
}

const patientTimelineStatuses = <String>[
  'pending_review',
  'approved',
  'assigned',
  'accepted',
  'on_the_way',
  'arrived',
  'in_service',
  'completed',
];
