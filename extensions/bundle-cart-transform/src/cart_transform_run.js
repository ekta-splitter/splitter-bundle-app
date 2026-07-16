export function cartTransformRun(input) {

  const operations = [];

  for (const line of input.cart.lines) {

    const attr = line.attribute;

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


    const expandedCartItems = variantIds.map(id => ({
      merchandiseId: id,
      quantity: 1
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