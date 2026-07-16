import { useEffect, useState } from "react";
import { useLoaderData, useFetcher } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
    query getBundleSettings {
      shop {
        metafield(namespace: "custom", key: "bundle_discount_settings") {
          value
        }
      }
    }`
  );
  const responseJson = await response.json();
  const raw = responseJson.data.shop.metafield?.value;

  const defaultSettings = {
    enabled: true,
    tier2: 10,
    tier3: 15,
    tier4: 20
  };

  const settings = raw ? JSON.parse(raw) : defaultSettings;

  return { settings };
};

export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();

  const settings = {
    enabled: formData.get("enabled") === "true",
    tier2: Number(formData.get("tier2")),
    tier3: Number(formData.get("tier3")),
    tier4: Number(formData.get("tier4"))
  };

  const shopResponse = await admin.graphql(
    `#graphql
    query getShopId {
      shop {
        id
      }
    }`
  );
  const shopJson = await shopResponse.json();
  const shopId = shopJson.data.shop.id;

  const response = await admin.graphql(
    `#graphql
    mutation setBundleSettings($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) {
        metafields { id }
        userErrors { field message }
      }
    }`,
    {
      variables: {
        metafields: [
          {
            ownerId: shopId,
            namespace: "custom",
            key: "bundle_discount_settings",
            type: "json",
            value: JSON.stringify(settings)
          }
        ]
      }
    }
  );

  const responseJson = await response.json();
  return { success: true, settings, errors: responseJson.data.metafieldsSet.userErrors };
};

export default function AdditionalPage() {
  const { settings: initialSettings } = useLoaderData();
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const [enabled, setEnabled] = useState(initialSettings.enabled);
  const [tier2, setTier2] = useState(initialSettings.tier2);
  const [tier3, setTier3] = useState(initialSettings.tier3);
  const [tier4, setTier4] = useState(initialSettings.tier4);

  const isSaving = fetcher.state === "submitting";

  useEffect(() => {
    if (fetcher.data?.success) {
      shopify.toast.show("Bundle discount settings saved");
    }
  }, [fetcher.data, shopify]);

  const handleSave = () => {
    fetcher.submit(
      {
        enabled: String(enabled),
        tier2: String(tier2),
        tier3: String(tier3),
        tier4: String(tier4)
      },
      { method: "POST" }
    );
  };

  return (
    <s-page heading="Bundle Discount Settings">
      <s-button
        slot="primary-action"
        onClick={handleSave}
        {...(isSaving ? { loading: true } : {})}
      >
        Save
      </s-button>

      <s-section heading="Discount Configuration">
        <s-paragraph>
          Control whether the bundle discount is applied automatically and set
          the discount percentage based on the number of items in the bundle.
        </s-paragraph>

        <s-stack direction="block" gap="base">
          <s-checkbox
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            label="Enable bundle discount"
          />

          <s-text-field
            label="Discount % for 2 items"
            type="number"
            value={tier2}
            onChange={(e) => setTier2(e.target.value)}
            disabled={!enabled}
          />

          <s-text-field
            label="Discount % for 3 items"
            type="number"
            value={tier3}
            onChange={(e) => setTier3(e.target.value)}
            disabled={!enabled}
          />

          <s-text-field
            label="Discount % for 4 or more items"
            type="number"
            value={tier4}
            onChange={(e) => setTier4(e.target.value)}
            disabled={!enabled}
          />
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="How it works">
        <s-paragraph>
          When a customer adds 2 or more products under the same bundle, the
          discount percentage configured here is applied automatically based
          on the number of items.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};