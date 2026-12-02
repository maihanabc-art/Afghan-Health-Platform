import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'api_client.dart';

final apiProvider = Provider<ApiClient>((ref) => ApiClient());

class SessionUser {
  SessionUser({required this.id, required this.name, required this.roles});
  final String id;
  final String name;
  final List<String> roles;
}

class SessionController extends AsyncNotifier<SessionUser?> {
  @override
  Future<SessionUser?> build() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('access_token');
    final userId = prefs.getString('user_id');
    final name = prefs.getString('user_name');
    final roles = prefs.getStringList('user_roles') ?? [];
    if (token == null || userId == null) return null;
    return SessionUser(id: userId, name: name ?? 'User', roles: roles);
  }

  Future<void> login(String email, String password) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      final result = await ref.read(apiProvider).request('POST', '/auth/login',
        body: {'email': email, 'password': password});
      final data = result['user'] as Map<String, dynamic>;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('access_token', result['accessToken'] as String);
      await prefs.setString('user_id', data['id'] as String);
      await prefs.setString('user_name', data['fullName'] as String);
      await prefs.setStringList('user_roles', List<String>.from(data['roles'] ?? []));
      return SessionUser(id: data['id'], name: data['fullName'],
        roles: List<String>.from(data['roles'] ?? []));
    });
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('access_token');
    await prefs.remove('user_id');
    await prefs.remove('user_name');
    await prefs.remove('user_roles');
    state = const AsyncData(null);
  }
}

final sessionProvider = AsyncNotifierProvider<SessionController, SessionUser?>(
  SessionController.new,
);
