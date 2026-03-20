import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { AuthController } from '@/src/controllers/auth-controller';
import { ScoreController } from '@/src/controllers/score-controller';
import { Account } from '@/src/models/account';
import { StudentScoreView } from '@/src/models/score';

export default function LoginScoreView() {
  const authController = useMemo(() => new AuthController(), []);
  const scoreController = useMemo(() => new ScoreController(), []);
  const borderColor = useThemeColor({}, 'icon');
  const tintColor = useThemeColor({}, 'tint');

  const [username, setUsername] = useState('s001');
  const [password, setPassword] = useState('123456');
  const [isLoading, setIsLoading] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [studentScores, setStudentScores] = useState<StudentScoreView | null>(null);

  const onLogin = useCallback(async () => {
    setIsLoading(true);
    try {
      const loggedInAccount = await authController.login({ username, password });
      const data = await scoreController.getStudentScores(loggedInAccount.username);

      setAccount(loggedInAccount);
      setStudentScores(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Đăng nhập thất bại.';
      Alert.alert('Thông báo', message);
      setAccount(null);
      setStudentScores(null);
    } finally {
      setIsLoading(false);
    }
  }, [authController, password, scoreController, username]);

  const onLogout = useCallback(() => {
    setAccount(null);
    setStudentScores(null);
    setPassword('');
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {!account ? (
          <View style={styles.loginBlock}>
            <TextInput
              style={[styles.loginInput, { borderColor }]}
              placeholder="Username"
              placeholderTextColor={borderColor}
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
            <TextInput
              style={[styles.loginInput, { borderColor }]}
              placeholder="Password"
              placeholderTextColor={borderColor}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Pressable
              style={[styles.loginButton, { backgroundColor: tintColor }]}
              disabled={isLoading}
              onPress={onLogin}>
              <ThemedText type="defaultSemiBold" lightColor="#fff" darkColor="#fff">
                {isLoading ? 'Đang đăng nhập...' : 'Login'}
              </ThemedText>
            </Pressable>

            <ThemedText style={styles.helperText}></ThemedText>
          </View>
        ) : (
          <>
            <View style={[styles.card, { borderColor }]}>
              <ThemedText type="subtitle">Xin chào, {account.username}</ThemedText>
              <ThemedText>Vai trò: {account.role}</ThemedText>
            </View>

            {studentScores ? (
              <View style={[styles.card, { borderColor }]}>
                <ThemedText type="subtitle">Thông tin sinh viên</ThemedText>
                <ThemedText>Mã SV: {studentScores.student.code}</ThemedText>
                <ThemedText>Họ tên: {studentScores.student.name}</ThemedText>
                <ThemedText>Lớp: {studentScores.student.className}</ThemedText>

                <View style={styles.list}>
                  <ThemedText type="subtitle">Bảng điểm</ThemedText>
                  {studentScores.scores.length === 0 ? (
                    <ThemedText>Chưa có điểm.</ThemedText>
                  ) : (
                    studentScores.scores.map((item) => (
                      <View key={item.id} style={[styles.scoreItem, { borderColor }]}>
                        <ThemedText type="defaultSemiBold">{item.subject}</ThemedText>
                        <ThemedText>{item.score}</ThemedText>
                      </View>
                    ))
                  )}
                </View>
              </View>
            ) : null}

            <Pressable style={[styles.button, styles.logoutButton, { borderColor }]} onPress={onLogout}>
              <ThemedText type="defaultSemiBold" style={{ color: tintColor }}>
                Logout
              </ThemedText>
            </Pressable>
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  content: {
    flexGrow: 1,
    paddingBottom: 24,
    gap: 12,
  },
  loginBlock: {
    marginTop: 12,
    gap: 10,
  },
  helperText: {
    opacity: 0.7,
    textAlign: 'center',
    marginTop: 6,
  },
  card: {
    // borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  loginInput: {
    borderBottomWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 10,
    fontSize: 20,
  },
  loginButton: {
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  button: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutButton: {
    marginTop: 4,
  },
  list: {
    gap: 10,
    paddingTop: 6,
  },
  scoreItem: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
