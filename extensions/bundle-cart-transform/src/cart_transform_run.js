export function cartTransformRun(input) {

  const operations = [];

  for (const line of input.cart.lines) {

    const attr = line.variants;
    const priceAttr = line.prices;

    console.log("Variants:", attr?.value);
    console.log("Prices:", priceAttr?.value);

    if (!attr?.value) continue;

    let variantIds = [];

    try {
      variantIds = JSON.parse(
        attr.value.replace(/\\"/g, '"')
      );
    } catch(e) {
      continue;
    }


    if (!variantIds.length) continue;


    let prices = [];

    try {
      prices = JSON.parse(priceAttr.value);
    } catch (e) {
      prices = [];
    }

    const expandedCartItems = variantIds.map((id, index) => ({
      merchandiseId: id,
      quantity: 1,
      price: {
        adjustment: {
          fixedPricePerUnit: {
            amount: (Number(prices[index] || 0) / 100).toFixed(2)
          }
        }
      }
}));



    operations.push({
      lineExpand: {
        cartLineId: line.id,
        expandedCartItems
      }
    });

  }

  return {
    operations
  };
}