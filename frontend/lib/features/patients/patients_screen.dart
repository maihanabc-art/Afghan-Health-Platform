import 'package:flutter/material.dart';
import '../../core/api_client.dart';

class PatientsScreen extends StatefulWidget {
  const PatientsScreen({super.key});
  @override
  State<PatientsScreen> createState() => _PatientsScreenState();
}
class _PatientsScreenState extends State<PatientsScreen> {
  final search = TextEditingController();
  final name = TextEditingController();
  List<dynamic> patients = [];
  bool loading = false;
  String? error;

  Future<void> load() async {
    setState(() { loading = true; error = null; });
    try {
      final result = await ApiClient().request('GET',
        '/patients${search.text.trim().isEmpty ? '' : '?q=${Uri.encodeQueryComponent(search.text.trim())}'}');
      setState(() => patients = result['data'] is List ? result['data'] as List : result as List);
    } catch (e) {
      setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  Future<void> createPatient() async {
    if (name.text.trim().length < 2) return;
    try {
      await ApiClient().request('POST', '/patients', body: {'fullName': name.text.trim()});
      name.clear();
      if (mounted) Navigator.pop(context);
      await load();
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  void showCreate() {
    showDialog(context: context, builder: (_) => AlertDialog(
      title: const Text('Register patient'),
      content: TextField(controller: name, decoration: const InputDecoration(labelText: 'Full name')),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        FilledButton(onPressed: createPatient, child: const Text('Save')),
      ],
    ));
  }

  @override
  void initState() { super.initState(); load(); }
  @override
  void dispose() { search.dispose(); name.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Patients'), actions: [
      IconButton(onPressed: showCreate, icon: const Icon(Icons.person_add)),
    ]),
    body: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(children: [
        TextField(controller: search, decoration: InputDecoration(
          labelText: 'Search patients', suffixIcon: IconButton(
            icon: const Icon(Icons.search), onPressed: load)),
          onSubmitted: (_) => load()),
        const SizedBox(height: 12),
        if (loading) const LinearProgressIndicator(),
        if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
        Expanded(child: ListView.builder(
          itemCount: patients.length,
          itemBuilder: (_, i) {
            final p = patients[i] as Map<String, dynamic>;
            return ListTile(
              leading: const CircleAvatar(child: Icon(Icons.person)),
              title: Text(p['fullName']?.toString() ?? 'Unnamed patient'),
              subtitle: Text('ID: ${p['id'] ?? ''}'),
            );
          },
        )),
      ]),
    ),
  );
}
