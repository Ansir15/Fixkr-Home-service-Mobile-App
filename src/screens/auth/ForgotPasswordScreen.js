import React, { useState } from 'react';
import { StyleSheet, Text, View, Pressable, Alert } from 'react-native';
import Colors from '../../constants/Colors';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { validateEmail } from '../../utils/validators';

export const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      Alert.alert(
        'Reset Link Sent',
        'If this email is registered, you will receive password reset instructions.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    }, 1200);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.navigate('Login')} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Login</Text>
        </Pressable>
        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>Enter your email to receive recovery instructions</Text>
      </View>
      <View style={styles.form}>
        <InputField
          label="Email Address"
          placeholder="name@domain.com"
          value={email}
          onChangeText={(text) => { setEmail(text); if (error) setError(null); }}
          icon="mail-outline"
          keyboardType="email-address"
          error={error}
        />
        <CustomButton
          title="Send Reset Link"
          onPress={handleReset}
          loading={loading}
          style={styles.submitBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  header: {
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  backBtn: {
    marginBottom: 24,
  },
  backText: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.light.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.textSecondary,
    marginTop: 6,
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  submitBtn: {
    marginTop: 12,
  },
});

export default ForgotPasswordScreen;
