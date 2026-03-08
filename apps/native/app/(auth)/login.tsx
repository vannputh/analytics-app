import { Redirect } from "expo-router"
import * as Haptics from "expo-haptics"
import { useState } from "react"
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native"

import { useAuth } from "@/components/auth-provider"
import { AuthStartupScreen } from "@/features/auth/auth-startup-screen"
import { AuthStatusCard } from "@/features/auth/auth-status-card"

export default function LoginScreen() {
  const {
    authMessage,
    authStatus,
    configurationError,
    hasRequiredConfig,
    initialized,
    isApproved,
    requestOtp,
    resendOtp,
    resetAuthFlow,
    verifyOtp,
  } = useAuth()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [submitting, setSubmitting] = useState(false)

  if (!initialized) {
    return (
      <AuthStartupScreen
        loading
        title="Opening your diary"
        detail="Preparing your account, restoring your session, and checking approval before the app loads."
      />
    )
  }

  if (isApproved) {
    return <Redirect href="/media" />
  }

  const awaitingCode = authStatus === "awaiting_code"

  async function handleSendCode() {
    try {
      setSubmitting(true)
      await requestOtp(email, mode)
      setOtpCode("")
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerifyCode() {
    try {
      setSubmitting(true)
      await verifyOtp(email, otpCode, mode)
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)

      if (mode === "signup") {
        setMode("login")
        setOtpCode("")
      }
    } catch {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResendCode() {
    try {
      setSubmitting(true)
      await resendOtp()
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setSubmitting(false)
    }
  }

  function handleModeChange(nextMode: "login" | "signup") {
    setMode(nextMode)
    setOtpCode("")
    resetAuthFlow()
  }

  const isSignupMode = mode === "signup"
  const secondaryPrompt = isSignupMode
    ? {
        action: "Sign in",
        lead: "Already have access?",
        nextMode: "login" as const,
      }
    : {
        action: "Request access",
        lead: "Don't have access?",
        nextMode: "signup" as const,
      }
  const showAuthMessage = !awaitingCode && authMessage

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#000000" }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "flex-end",
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 0,
      }}
    >
      <View
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 420,
          alignSelf: "center",
          justifyContent: "flex-end",
          gap: 24,
        }}
      >
        <Text
          selectable
          style={{
            textAlign: "center",
            fontSize: 28,
            fontWeight: "700",
            letterSpacing: -0.8,
            color: "#FFFFFF",
            textTransform: "lowercase",
          }}
        >
          analytics
        </Text>

        <View
          style={{
            minHeight: 560,
            gap: 20,
            padding: 24,
            justifyContent: "flex-end",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            borderCurve: "continuous",
            backgroundColor: "#FFFFFF",
          }}
        >
          <View style={{ gap: 8 }}>
            <Text selectable style={{ fontSize: 24, fontWeight: "700", color: "#111111" }}>
              {awaitingCode ? "enter your code" : isSignupMode ? "request access" : "sign in"}
            </Text>
            <Text selectable style={{ fontSize: 15, lineHeight: 22, color: "#52525B" }}>
              {awaitingCode
                ? `Enter the code sent to ${email.trim() || "your email"}.`
                : isSignupMode
                  ? "Verify your email to get access."
                  : "Use your email to get your OTP."}
            </Text>
          </View>

          {configurationError ? (
            <AuthStatusCard
              notice={{
                detail: `${configurationError} Restart Expo after setting the missing variables.`,
                title: "Configuration required",
                tone: "error",
              }}
            />
          ) : null}

          {showAuthMessage ? <AuthStatusCard notice={showAuthMessage} /> : null}

          {!awaitingCode ? (
            <>
              <View style={{ gap: 8 }}>
                <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#111111" }}>
                  Email
                </Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  placeholder="you@example.com"
                  placeholderTextColor="#71717A"
                  value={email}
                  onChangeText={setEmail}
                  style={{
                    borderRadius: 18,
                    borderCurve: "continuous",
                    borderWidth: 1,
                    borderColor: "#D4D4D8",
                    backgroundColor: "#FFFFFF",
                    paddingHorizontal: 16,
                    paddingVertical: 15,
                    fontSize: 16,
                    color: "#111111",
                  }}
                />
                <Text selectable style={{ fontSize: 13, lineHeight: 19, color: "#71717A" }}>
                  {isSignupMode
                    ? "New requests stay pending until an administrator approves them."
                    : "Only approved accounts can receive a sign-in code."}
                </Text>
              </View>

              <Pressable
                onPress={handleSendCode}
                disabled={submitting || !hasRequiredConfig}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 18,
                  borderCurve: "continuous",
                  paddingVertical: 16,
                  backgroundColor: "#111111",
                  opacity: submitting || !hasRequiredConfig ? 0.5 : 1,
                }}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
                    {isSignupMode ? "Continue" : "Send Code"}
                  </Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => handleModeChange(secondaryPrompt.nextMode)}
                disabled={submitting}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  opacity: submitting ? 0.5 : 1,
                }}
              >
                <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#71717A" }}>
                  {secondaryPrompt.lead}
                </Text>
                <Text selectable style={{ fontSize: 14, lineHeight: 20, fontWeight: "700", color: "#111111" }}>
                  {secondaryPrompt.action}
                </Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={{ gap: 8 }}>
                <Text selectable style={{ fontSize: 14, fontWeight: "700", color: "#111111" }}>
                  Verification code
                </Text>
                <TextInput
                  autoComplete="one-time-code"
                  keyboardType="number-pad"
                  placeholder="123456"
                  placeholderTextColor="#71717A"
                  value={otpCode}
                  onChangeText={(value) => setOtpCode(value.replace(/\D/g, ""))}
                  style={{
                    borderRadius: 18,
                    borderCurve: "continuous",
                    borderWidth: 1,
                    borderColor: "#D4D4D8",
                    backgroundColor: "#FFFFFF",
                    paddingHorizontal: 16,
                    paddingVertical: 15,
                    fontSize: 20,
                    letterSpacing: 4,
                    textAlign: "center",
                    color: "#111111",
                    fontVariant: ["tabular-nums"],
                  }}
                />
                <Text selectable style={{ fontSize: 13, lineHeight: 19, color: "#71717A" }}>
                  Codes arrive by email only.
                </Text>
              </View>

              <Pressable
                onPress={handleVerifyCode}
                disabled={submitting || !hasRequiredConfig || otpCode.trim().length < 6}
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 18,
                  borderCurve: "continuous",
                  paddingVertical: 16,
                  backgroundColor: "#111111",
                  opacity: submitting || !hasRequiredConfig || otpCode.trim().length < 6 ? 0.5 : 1,
                }}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text selectable style={{ fontSize: 16, fontWeight: "700", color: "#FFFFFF" }}>
                    {isSignupMode ? "Verify and Request Access" : "Verify and Sign In"}
                  </Text>
                )}
              </Pressable>

              <Pressable
                onPress={handleResendCode}
                disabled={submitting || !hasRequiredConfig}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  opacity: submitting || !hasRequiredConfig ? 0.5 : 1,
                }}
              >
                <Text selectable style={{ fontSize: 14, lineHeight: 20, color: "#71717A" }}>
                  Didn&apos;t get a code?
                </Text>
                <Text selectable style={{ fontSize: 14, lineHeight: 20, fontWeight: "700", color: "#111111" }}>
                  Resend
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  )
}
