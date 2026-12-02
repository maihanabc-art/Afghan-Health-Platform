import 'package:flutter/material.dart';
import '../../core/api_client.dart';

class HospitalsScreen extends StatefulWidget {
  const HospitalsScreen({super.key});
  @override
  State<HospitalsScreen> createState() => _HospitalsScreenState();
}
class _HospitalsScreenState extends State<HospitalsScreen> {
  List<dynamic> hospitals = [];
  bool loading = true;
  Future<void> load() async {
    try {
      final result = await ApiClient().request('GET', '/hospitals');
      setState(() => hospitals = result is List ? result : (result['data'] ?? []));
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally { if (mounted) setState(() => loading = false); }
  }
  @override
  void initState() { super.initState(); load(); }
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Hospitals')),
    body: loading ? const Center(child: CircularProgressIndicator()) :
      ListView.builder(itemCount: hospitals.length, itemBuilder: (_, i) {
        final h = hospitals[i] as Map<String, dynamic>;
        return ListTile(
          leading: const Icon(Icons.local_hospital),
          title: Text(h['name']?.toString() ?? ''),
          subtitle: Text('${h['province'] ?? ''} ${h['district'] ?? ''}'),
        );
      }),
  );
}
