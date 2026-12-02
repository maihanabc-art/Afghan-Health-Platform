import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/session.dart';
import '../patients/patients_screen.dart';
import '../hospitals/hospitals_screen.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(sessionProvider).value;
    final roles = user?.roles ?? [];
    final isAdmin = roles.contains('PLATFORM_ADMIN') || roles.contains('HOSPITAL_ADMIN');
    return Scaffold(
      appBar: AppBar(
        title: const Text('Afghan Health'),
        actions: [
          IconButton(
            tooltip: 'Sign out',
            onPressed: () => ref.read(sessionProvider.notifier).logout(),
            icon: const Icon(Icons.logout),
          )
        ],
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 1000),
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Text('Welcome, ${user?.name ?? 'User'}',
                style: Theme.of(context).textTheme.headlineSmall),
              const SizedBox(height: 6),
              Text('Roles: ${roles.join(', ')}'),
              const SizedBox(height: 20),
              Wrap(spacing: 12, runSpacing: 12, children: [
                _ActionCard(icon: Icons.people, title: 'Patients',
                  onTap: () => Navigator.push(context,
                    MaterialPageRoute(builder: (_) => const PatientsScreen()))),
                if (isAdmin)
                  _ActionCard(icon: Icons.local_hospital, title: 'Hospitals',
                    onTap: () => Navigator.push(context,
                      MaterialPageRoute(builder: (_) => const HospitalsScreen()))),
                const _ActionCard(icon: Icons.calendar_month, title: 'Appointments',
                  subtitle: 'API foundation available'),
                const _ActionCard(icon: Icons.medical_services, title: 'Clinical visits',
                  subtitle: 'API foundation available'),
                const _ActionCard(icon: Icons.qr_code, title: 'QR health cards',
                  subtitle: 'API foundation available'),
                const _ActionCard(icon: Icons.medication, title: 'Prescriptions & pharmacy',
                  subtitle: 'API foundation available'),
                const _ActionCard(icon: Icons.sync, title: 'Synchronization',
                  subtitle: 'API foundation available'),
              ]),
            ],
          ),
        ),
      ),
    );
  }
}

class _ActionCard extends StatelessWidget {
  const _ActionCard({required this.icon, required this.title, this.subtitle, this.onTap});
  final IconData icon;
  final String title;
  final String? subtitle;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: 220,
    child: Card(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Icon(icon, size: 30, color: Theme.of(context).colorScheme.primary),
            const SizedBox(height: 12),
            Text(title, style: Theme.of(context).textTheme.titleMedium),
            if (subtitle != null) Text(subtitle!, style: Theme.of(context).textTheme.bodySmall),
          ]),
        ),
      ),
    ),
  );
}
