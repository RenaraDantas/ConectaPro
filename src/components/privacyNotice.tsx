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
          <Text accessibilityRole="header" style={styles.title}>{notice.title}</Text>
          {notice.intro.map((paragraph) => (
            <Text key={paragraph} style={styles.body}>{paragraph}</Text>
          ))}
          <Text style={styles.body}>
            ConectaPro keeps the notice version, language and confirmation time with your account to record which notice was shown during registration.
          </Text>
          {notice.sections.map(({ heading, paragraphs }) => (
            <View key={heading} style={styles.section}>
              <Text accessibilityRole="header" style={styles.heading}>{heading}</Text>
              {paragraphs.map((paragraph) => {
                const [before, after] = paragraph.split("ico.org.uk/make-a-complaint");
                return (
                  <Text key={paragraph} style={styles.body}>
                    {before}
                    {after !== undefined && (
                      <Text accessibilityRole="link" onPress={() => void openSource(notice.complaintUrl)} style={styles.link}>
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
              <Text key={url} accessibilityRole="link" onPress={() => void openSource(url)} style={styles.link}>
                {label}
              </Text>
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
          <Pressable accessibilityRole="button" onPress={onClose} style={styles.close}>
            <Text style={styles.link}>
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
      <Pressable accessibilityRole="button" onPress={openNotice} style={styles.close}>
        <Text style={styles.link}>{isPortuguese ? "Aviso de privacidade" : "Privacy notice"}</Text>
      </Pressable>
      {visible && <PrivacyNotice visible={visible} onClose={() => setVisible(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 24, gap: 12 },
  title: { fontSize: 25, fontWeight: "700", color: "#17324d" },
  body: { color: "#24384b", fontSize: 16, lineHeight: 24 },
  section: { gap: 8, marginTop: 8 },
  heading: { color: "#17324d", fontSize: 18, fontWeight: "700" },
  actions: { paddingTop: 12, paddingHorizontal: 24, borderTopWidth: 1, borderColor: "#e2e8f0" },
  close: { alignItems: "center", justifyContent: "center", minHeight: 44, paddingVertical: 8 },
  link: { color: "#0b51a3", fontSize: 15, textDecorationLine: "underline" },
});
