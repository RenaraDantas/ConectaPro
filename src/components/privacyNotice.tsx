import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Keyboard, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { privacyNotice } from "../utils/privacyNotice";
import { Button } from "./button";

type PrivacyNoticeProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm?: () => void;
};

export function PrivacyNotice({ visible, onClose, onConfirm }: PrivacyNoticeProps) {
  const notice = privacyNotice;
  const [overview, effectiveDate] = notice.intro;

  async function openSource(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("Unable to open the link", url);
    }
  }

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.introduction}>
            <Text accessibilityRole="header" style={styles.title}>{notice.title}</Text>
            <Text style={styles.date}>{effectiveDate}</Text>
            <Text style={styles.body}>{overview}</Text>
            <Text style={styles.body}>
              ConectaPro keeps the notice version, language and confirmation time with your account to record which notice was shown during registration.
            </Text>
          </View>
          {notice.sections.map(({ heading, paragraphs }) => (
            <View key={heading} style={styles.section}>
              <Text accessibilityRole="header" style={styles.heading}>{heading}</Text>
              {paragraphs.map((paragraph) => {
                const [before, after] = paragraph.split("ico.org.uk/make-a-complaint");
                return (
                  <Text key={paragraph} style={styles.body}>
                    {before}
                    {after !== undefined && (
                      <Text accessibilityRole="link" onPress={() => void openSource(notice.complaintUrl)} style={styles.inlineLink}>
                        ico.org.uk/make-a-complaint
                      </Text>
                    )}
                    {after}
                  </Text>
                );
              })}
            </View>
          ))}
          <View style={styles.section}>
            <Text accessibilityRole="header" style={styles.heading}>{notice.sourcesHeading}</Text>
            {notice.sources.map(({ label, url }) => (
              <Pressable key={url} accessibilityRole="link" onPress={() => void openSource(url)} style={styles.source}>
                <Text style={[styles.body, styles.inlineLink]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <View style={styles.actions}>
          {onConfirm && (
            <Button
              label="I’ve read the notice. Create account"
              onPress={onConfirm}
            />
          )}
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.linkButton}>
            <Text style={styles.footerLink}>
              {onConfirm ? "Back to registration" : "Close"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function PrivacyNoticeLink() {
  const { i18n } = useTranslation();
  const [visible, setVisible] = useState(false);
  const language = i18n.resolvedLanguage ?? i18n.language;
  const isPortuguese = language?.toLowerCase().split(/[-_]/)[0] === "pt";

  function openNotice() {
    Keyboard.dismiss();
    setVisible(true);
  }

  return (
    <>
      <Pressable accessibilityRole="button" onPress={openNotice} style={styles.linkButton}>
        <Text style={styles.footerLink}>{isPortuguese ? "Aviso de privacidade" : "Privacy notice"}</Text>
      </Pressable>
      {visible && <PrivacyNotice visible={visible} onClose={() => setVisible(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 16 },
  introduction: {
    padding: 16,
    gap: 8,
    borderRadius: 12,
    backgroundColor: "#f3f7fb",
  },
  title: { fontSize: 21, lineHeight: 28, fontWeight: "600", color: "#17324d" },
  date: { fontSize: 12, lineHeight: 17, color: "#475569" },
  body: { fontSize: 14, lineHeight: 21, color: "#334155" },
  section: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#dbe4ed",
  },
  heading: { color: "#17324d", fontSize: 15, lineHeight: 21, fontWeight: "600" },
  source: { justifyContent: "center", minHeight: 44, paddingVertical: 6 },
  actions: {
    paddingTop: 8,
    paddingHorizontal: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#dbe4ed",
  },
  linkButton: { alignItems: "center", justifyContent: "center", minHeight: 44, paddingVertical: 8 },
  inlineLink: { color: "#0b51a3", textDecorationLine: "underline" },
  footerLink: { color: "#0b51a3", fontSize: 13, textDecorationLine: "underline", textAlign: "center" },
});
