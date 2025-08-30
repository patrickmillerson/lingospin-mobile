// src/screens/TermsOfUseScreen.js
import React from "react";
import { View, Text, ScrollView } from "react-native";
import GradientBackground from "../components/GradientBackground";
import TopBar from "../components/TopBar";
import Card from "../components/Card";
import { colors, fonts } from "../theme";

export default function TermsOfUseScreen({ navigation }) {
  return (
    <GradientBackground>
      <TopBar title="Terms of Use" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 28 }}>
        <Card>
          <Text style={{ color: colors.text, fontFamily: fonts.bold, fontSize: 22 }}>
            Terms of Use
          </Text>

          <Text style={{ color: colors.text, marginTop: 12, lineHeight: 22 }}>
            By using LingoSpin (“the App”), you agree to these Terms of Use. If you do not agree,
            do not use the App.
          </Text>

          <Section title="1. Use of the App" />
          <P>
            You must be legally permitted to use the App in your region. You agree not to misuse
            the App, reverse engineer it, disrupt its services, or interfere with other users.
          </P>

          <Section title="2. Accounts" />
          <P>
            You are responsible for your account and keeping credentials secure. We may suspend or
            terminate accounts that violate these Terms or applicable laws.
          </P>

          <Section title="3. Content & Gameplay Data" />
          <P>
            We process gameplay data (scores, time, coins), profile data (nickname, country code),
            and account data (email) to provide the service. See our Privacy Policy for details.
          </P>

          <Section title="4. Coins & Leaderboards" />
          <P>
            Coins are an in-app balance without real-world value. We may adjust or revoke coin
            balances in cases of abuse. Leaderboards are provided “as-is”.
          </P>

          <Section title="5. Updates & Availability" />
          <P>
            We may modify or discontinue features without notice. The App may be unavailable during
            maintenance or outages.
          </P>

          <Section title="6. Disclaimer & Liability" />
          <P>
            The App is provided “as-is” without warranties. To the maximum extent permitted by law,
            we are not liable for indirect or consequential damages arising from your use of the App.
          </P>

          <Section title="7. Termination" />
          <P>
            You may stop using the App at any time. We may terminate or suspend your access if you
            violate these Terms or applicable laws.
          </P>

          <Section title="8. Changes to Terms" />
          <P>
            We may update these Terms from time to time. Material changes will be highlighted in
            the App. Continued use constitutes acceptance of the updated Terms.
          </P>

          <Section title="9. Contact" />
          <P>
            For questions, contact: <Text style={{ fontFamily: fonts.semibold }}>patmillerson@gmail.com</Text>
          </P>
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
