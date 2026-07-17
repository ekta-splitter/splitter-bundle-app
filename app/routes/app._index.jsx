import { boundary } from "@shopify/shopify-app-react-router/server";

export default function AdditionalPage() {
  return (
    <s-page heading="Bundle Settings">
      <s-section heading="Welcome to Bundle Manager">
        <s-paragraph>
          Manage and configure your custom bundle experience from your
          storefront customizer.
        </s-paragraph>

        <s-paragraph>
          This app uses Shopify Cart Transform functionality to create and
          manage bundles. Bundle products, variants, pricing, and discounts are
          handled dynamically based on the bundle configuration created in the
          customizer.
        </s-paragraph>

        <s-paragraph>
          Customers can select bundle items, add them to cart, and the system
          automatically expands the bundle into individual products while
          maintaining the correct bundle structure.
        </s-paragraph>
      </s-section>

      <s-section heading="How it works">
        <s-stack direction="block" gap="base">
          <s-paragraph>
            • Bundle configuration is managed through the storefront
            customizer.
          </s-paragraph>

          <s-paragraph>
            • Selected variants are passed to Shopify Cart Transform using cart
            attributes.
          </s-paragraph>

          <s-paragraph>
            • Cart Transform expands the bundle into individual cart items.
          </s-paragraph>

          <s-paragraph>
            • Bundle pricing and discounts are applied based on the configured
            bundle data.
          </s-paragraph>
        </s-stack>
      </s-section>

      <s-section heading="Status">
        <s-paragraph>
          Your custom bundle functionality is active and running through
          Shopify Functions.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};