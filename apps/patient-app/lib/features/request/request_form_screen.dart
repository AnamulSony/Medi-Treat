import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../data/models/patient_models.dart';
import '../../shared/widgets/common_widgets.dart';
import 'request_draft_controller.dart';

class RequestFormScreen extends StatefulWidget {
  const RequestFormScreen({super.key});

  @override
  State<RequestFormScreen> createState() => _RequestFormScreenState();
}

class _RequestFormScreenState extends State<RequestFormScreen> {
  final _formKey = GlobalKey<FormState>();
  final _patientNameController = TextEditingController(text: 'Emma Johnson');
  final _careTypeController = TextEditingController(text: 'Post-surgery recovery visit');
  final _conditionController = TextEditingController();
  final _dateController = TextEditingController();
  final _durationController = TextEditingController(text: '2');
  final _locationController = TextEditingController();
  final _budgetController = TextEditingController(text: '3000');
  DateTime? _preferredTime;

  @override
  void dispose() {
    _patientNameController.dispose();
    _careTypeController.dispose();
    _conditionController.dispose();
    _dateController.dispose();
    _durationController.dispose();
    _locationController.dispose();
    _budgetController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: AppPage(
          title: 'Request Care',
          subtitle: 'Tell us about the post-surgery support needed so admin can review condition, pricing, and scheduling.',
          showBackButton: true,
          floatingFooter: PrimaryButton(
            label: 'Review Request',
            onPressed: _submitForm,
          ),
          children: [
            Form(
              key: _formKey,
              child: Column(
                children: [
                  TextFormField(
                    controller: _patientNameController,
                    decoration: const InputDecoration(labelText: 'Patient name'),
                    validator: _requiredValidator,
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _careTypeController,
                    decoration: const InputDecoration(labelText: 'Type of care needed'),
                    validator: _requiredValidator,
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _conditionController,
                    minLines: 3,
                    maxLines: 4,
                    decoration: const InputDecoration(
                      labelText: 'Surgery / condition note',
                      helperText: 'Share wound care, pain level, mobility issues, or medication concerns.',
                    ),
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _dateController,
                    readOnly: true,
                    decoration: const InputDecoration(labelText: 'Preferred date and time'),
                    onTap: _pickDateTime,
                    validator: (value) => _preferredTime == null ? 'Please select date and time' : null,
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _durationController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(labelText: 'Duration in hours'),
                    validator: _requiredValidator,
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _locationController,
                    minLines: 2,
                    maxLines: 3,
                    decoration: const InputDecoration(labelText: 'Address / location'),
                    validator: _requiredValidator,
                  ),
                  const SizedBox(height: 14),
                  TextFormField(
                    controller: _budgetController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(labelText: 'Budget offer (BDT)'),
                    validator: _requiredValidator,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _pickDateTime() async {
    final now = DateTime.now();
    final pickedDate = await showDatePicker(
      context: context,
      initialDate: now,
      firstDate: now,
      lastDate: now.add(const Duration(days: 30)),
    );
    if (pickedDate == null || !mounted) {
      return;
    }
    final pickedTime = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.fromDateTime(now.add(const Duration(hours: 2))),
    );
    if (pickedTime == null) {
      return;
    }
    final preferredTime = DateTime(
      pickedDate.year,
      pickedDate.month,
      pickedDate.day,
      pickedTime.hour,
      pickedTime.minute,
    );
    setState(() {
      _preferredTime = preferredTime;
      _dateController.text = '${preferredTime.day}/${preferredTime.month}/${preferredTime.year}  ${pickedTime.format(context)}';
    });
  }

  void _submitForm() {
    if (!_formKey.currentState!.validate() || _preferredTime == null) {
      return;
    }
    context.read<RequestDraftController>().saveDraft(
          CareRequestDraft(
            patientName: _patientNameController.text.trim(),
            careType: _careTypeController.text.trim(),
            preferredTime: _preferredTime!,
            durationHours: int.parse(_durationController.text.trim()),
            locationText: _locationController.text.trim(),
            offeredBudget: double.parse(_budgetController.text.trim()),
            conditionNote: _conditionController.text.trim().isEmpty ? null : _conditionController.text.trim(),
          ),
        );
    context.push('/request/summary');
  }

  String? _requiredValidator(String? value) {
    if (value == null || value.trim().isEmpty) {
      return 'This field is required';
    }
    return null;
  }
}
