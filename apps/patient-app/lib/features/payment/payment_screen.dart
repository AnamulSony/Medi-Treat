import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../shared/widgets/common_widgets.dart';
import 'payment_controller.dart';

class PaymentScreen extends StatefulWidget {
  const PaymentScreen({
    required this.careRequestId,
    super.key,
  });

  final String careRequestId;

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  String _selectedMethod = 'cash';
  final _referenceController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        context.read<PaymentController>().load(widget.careRequestId, method: _selectedMethod);
      }
    });
  }

  @override
  void dispose() {
    _referenceController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<PaymentController>();
    final payment = controller.payment;
    return Scaffold(
      body: SafeArea(
        child: AppPage(
          title: 'Confirm Payment',
          subtitle: 'Review the approved price and confirm how payment was completed.',
          showBackButton: true,
          floatingFooter: PrimaryButton(
            label: payment?.status == 'paid' ? 'Payment Confirmed' : 'Confirm Payment',
            isBusy: controller.isLoading,
            onPressed: payment?.status == 'paid'
                ? null
                : () async {
                    final success = await context.read<PaymentController>().confirm(
                          careRequestId: widget.careRequestId,
                          method: _selectedMethod,
                          transactionReference: _referenceController.text.trim().isEmpty
                              ? null
                              : _referenceController.text.trim(),
                        );
                    if (!success || !context.mounted) {
                      return;
                    }
                    context.go('/review/${widget.careRequestId}');
                  },
          ),
          children: [
            if (payment != null)
              GlassCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Service payment summary', style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 14),
                    InfoRow(label: 'Amount', value: 'BDT ${payment.amount.toStringAsFixed(0)}'),
                    InfoRow(label: 'Status', value: payment.status.toUpperCase()),
                    InfoRow(label: 'Current method', value: payment.method),
                  ],
                ),
              ),
            const SizedBox(height: 16),
            GlassCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Select payment method', style: Theme.of(context).textTheme.titleLarge),
                  const SizedBox(height: 14),
                  Wrap(
                    spacing: 10,
                    runSpacing: 10,
                    children: ['cash', 'card', 'mobile_banking', 'bank_transfer']
                        .map(
                          (method) => ChoiceChip(
                            label: Text(method.replaceAll('_', ' ')),
                            selected: _selectedMethod == method,
                            onSelected: (_) => setState(() => _selectedMethod = method),
                          ),
                        )
                        .toList(growable: false),
                  ),
                  const SizedBox(height: 14),
                  TextField(
                    controller: _referenceController,
                    decoration: const InputDecoration(
                      labelText: 'Transaction reference (optional)',
                    ),
                  ),
                ],
              ),
            ),
            if (controller.errorMessage != null) ...[
              const SizedBox(height: 12),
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
