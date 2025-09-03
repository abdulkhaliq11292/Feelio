import * as InAppPurchases from "expo-in-app-purchases";
import React, { useEffect, useState } from "react";
import { Alert, Button, ScrollView, StyleSheet, Text, View } from "react-native";

const productIds = ["coffee_2", "coffee_4"];

type IAPurchaseScreenProps = {
  onClose: () => void;
};

export default function IAPurchaseScreen({ onClose }: IAPurchaseScreenProps) {
  const [products, setProducts] = useState<InAppPurchases.IAPItemDetails[]>([]);

  useEffect(() => {
    const init = async () => {
      try {
        await InAppPurchases.connectAsync();
        const items = await InAppPurchases.getProductsAsync(productIds);
        setProducts(items.results ?? []);
      } catch (error) {
        Alert.alert("Error", "Failed to load products");
      }
    };

    init();

    InAppPurchases.setPurchaseListener(({ responseCode, results }) => {
      if (responseCode === InAppPurchases.IAPResponseCode.OK) {
        results.forEach(async (purchase) => {
          if (!purchase.acknowledged) {
            Alert.alert("Success", `You bought ${purchase.productId}`);
            await InAppPurchases.finishTransactionAsync(purchase, true);
          }
        });
      } else if (responseCode === InAppPurchases.IAPResponseCode.USER_CANCELED) {
        Alert.alert("Cancelled", "Purchase was cancelled");
      } else {
        Alert.alert("Error", "Purchase failed");
      }
    });

    return () => {
      InAppPurchases.disconnectAsync();
    };
  }, []);

  const buyProduct = async (id: string) => {
    try {
      await InAppPurchases.purchaseItemAsync(id);
    } catch (error) {
      Alert.alert("Error", "Could not initiate purchase");
    }
  };

  return (
    <ScrollView>
      <Text style={styles.title}>Support with Coffee ☕</Text>
      {products.length === 0 && <Text style={{ marginBottom: 20 }}>Loading products...</Text>}
      {products.map((p) => (
        <View key={p.productId} style={{ marginBottom: 15 }}>
          <Button
            title={`Buy ${p.title} (${p.price})`}
            onPress={() => buyProduct(p.productId)}
          />
        </View>
      ))}
      <Button title="Close" onPress={onClose} color="#FF3B30" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 18,
    marginBottom: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
});
