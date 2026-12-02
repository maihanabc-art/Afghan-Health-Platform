import 'package:flutter_test/flutter_test.dart';
import 'package:afghan_health/app.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

void main() {
  testWidgets('app builds', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: AfghanHealthApp()));
    await tester.pump();
    expect(find.text('Afghan Health'), findsOneWidget);
  });
}
