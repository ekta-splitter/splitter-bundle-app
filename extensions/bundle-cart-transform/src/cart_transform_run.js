export function cartTransformRun(input) {
  const operations = [];

  for (const line of input.cart.lines) {
    const bundleVariants = line.bundle_variants?.value;
    if (!bundleVariants) continue;

    let variantIds = [];

    try {
      variantIds = JSON.parse(bundleVariants);
    } catch {
      continue;
    }

    const discount = parseFloat(
      line.custom_discount_attr?.value || "0"
    );

    operations.push({
      lineExpand: {
        cartLineId: line.id,

        expandedCartItems: variantIds.map(id => ({
          merchandiseId: id,
          quantity: 1
        })),

        title: line.title_attr?.value || "Bundle",

        image: line.image_attr?.value
          ? {
              url: line.image_attr.value
            }
          : undefined,

        ...(discount > 0 && {
          price: {
            percentageDecrease: {
              value: discount
            }
          }
        })
      }
    });
  }

  return {
    operations
  };
}