// src/screens/PrivacyPolicyScreen.js
import React from "react";
import { View, Text, ScrollView } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import { colors, fonts, radius } from "../theme";

export default function PrivacyPolicyScreen({ navigation }) {
  return (
    <GradientBackground>
      <TopBar title="Privacy Policy" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 28 }}>
        <Card>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 22 }}>
            Privacy Policy
          </Text>

          <Text style={{ color: colors.textMuted, marginTop: 6 }}>
            Effective date: September 5, 2025
          </Text>

          <Text style={{ color: colors.text, marginTop: 12, lineHeight: 22 }}>
            This Privacy Policy describes how LingoSpin (“the App”) collects, uses, and
            shares your information. By using the App, you agree to the practices described here.
          </Text>

          <Section title="Who we are" />
          <P>
            Controller: Patrick Millerson, Willemstad, Curaçao. Contact:{" "}
            <Text style={{ fontFamily: fonts.semibold }}>patmillerson@gmail.com</Text>
          </P>

          <Section title="Information we collect" />
          <Bullets
            items={[
              "Account & Contact: email address (for login and account communication).",
              "Profile: nickname and chosen country (ISO-2 code).",
              "Gameplay: rounds, scores, time taken, coins earned/spent, difficulty, and session summaries.",
              "Device: a randomly generated device identifier used to match gameplay sessions and prevent abuse.",
              "Diagnostics: basic analytics and crash data to improve stability (no precise location).",
            ]}
          />

          <Section title="How we use your information" />
          <Bullets
            items={[
              "Provide core gameplay (matches, hints, leaderboards, and coins).",
              "Authenticate users and maintain account security.",
              "Sync and display your profile and leaderboards.",
              "Improve the App, troubleshoot issues, and prevent fraud/abuse.",
              "Comply with legal obligations and enforce our terms.",
            ]}
          />

          <Section title="Legal bases (EEA/UK where applicable)" />
          <Bullets
            items={[
              "Performance of a contract (providing the App and core features).",
              "Legitimate interests (security, fraud prevention, product improvement).",
              "Consent (where required by law).",
              "Legal obligations (when processing is required by law).",
            ]}
          />

          <Section title="Sharing" />
          <P>
            We do not sell your personal information. We may share data with service providers
            who help us operate the App (e.g., hosting, analytics), strictly under contracts
            that limit their use of your data. We may also share data if required by law or to
            protect our rights, users, or the public.
          </P>

          <Section title="Data retention" />
          <P>
            We keep personal data only as long as necessary for the purposes described in this
            policy, unless a longer period is required by law. You can request deletion of your
            account at any time from your Profile (“Delete my account”).
          </P>

          <Section title="Security" />
          <P>
            We use reasonable technical and organizational safeguards to protect your data.
            However, no system is perfectly secure.
          </P>

          <Section title="Children" />
          <P>
            LingoSpin is not directed to children under the age where parental consent is
            required in your region. If you believe a child has provided us personal data,
            please contact us to request deletion.
          </P>

          <Section title="International transfers" />
          <P>
            Your data may be processed in countries outside your residence. We take steps to
            ensure appropriate protections consistent with applicable law.
          </P>

          <Section title="Your rights" />
          <P>
            Depending on your location, you may have rights to access, correct, delete, or
            port your data, or object to/limit certain processing. You can manage much of your
            data in the App (profile edits and account deletion). For other requests, email{" "}
            <Text style={{ fontFamily: fonts.semibold }}>patmillerson@gmail.com</Text>.
          </P>

          <Section title="Changes to this policy" />
          <P>
            We may update this Privacy Policy from time to time. Material changes will be
            highlighted in the App. Your continued use after changes means you accept the
            updated policy.
          </P>

          <Section title="Contact" />
          <P>
            Patrick Millerson{"\n"}
            Willemstad, Curaçao{"\n"}
            <Text style={{ fontFamily: fonts.semibold }}>patmillerson@gmail.com</Text>
          </P>

          <Text
            style={{
              color: colors.textMuted,
              marginTop: 14,
              fontSize: 12,
              lineHeight: 18,
            }}
          >
            This Privacy Policy template is provided for convenience and does not constitute legal
            advice. Consider consulting a lawyer to ensure compliance with laws applicable to you.
          </Text>
        </Card>
      </ScrollView>
    </GradientBackground>
  );
}

function Section({ title }) {
  return (
    <Text
      style={{
        color: colors.text,
        fontFamily: fonts.semibold,
        fontSize: 18,
        marginTop: 16,
      }}
    >
      {title}
    </Text>
  );
}

function P({ children }) {
  return (
    <Text style={{ color: colors.text, marginTop: 8, lineHeight: 22 }}>{children}</Text>
  );
}

function Bullets({ items }) {
  return (
    <View style={{ marginTop: 8 }}>
      {items.map((t, i) => (
        <View key={i} style={{ flexDirection: "row", marginTop: i === 0 ? 0 : 6 }}>
          <Text style={{ color: colors.text, marginRight: 8 }}>•</Text>
          <Text style={{ color: colors.text, flex: 1, lineHeight: 22 }}>{t}</Text>
        </View>
      ))}
    </View>
  );
}
