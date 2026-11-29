import {
	GroupUnsoldOut,
	GetAverageStocked,
	GetAverageSold,
	GetSellThroughRate,
	GroupByProduct,
	PrintPackingList,
	Recommend,
	Recommendation,
	SaleRecord,
	EstimateWastage,
} from "@/types";


export const groupByProduct: GroupByProduct = (sales) => {
	return sales.reduce(
		(groups, sale) => {
			const key = sale.productName;
			if (!groups[key]) {
				groups[key] = [];
			}

			groups[key].push(sale);
			return groups;
		},
		{} as Record<string, SaleRecord[]>,
	);
};

export const groupUnsoldOut: GroupUnsoldOut = (sales) => {
	const filteredSales = sales.filter((sale) => sale.isSoldOut !== true);
	if (filteredSales.length === 0) {
		throw new Error("There are no unsold-out sales");
	}

	const groupedSales = groupByProduct(filteredSales);

	return groupedSales;
}

export const getAverageSold: GetAverageSold = (groupedSales: Record<string, SaleRecord[]>) => {
	let averageSold: Record<string, number> = {};

	Object.keys(groupedSales).forEach((key) => {
		// Formula: average sold = sum of units sold / number of sales records, rounded to a whole unit.
		let totalSold = groupedSales[key].reduce((prev, amount) => prev + amount.amountSold, 0);
		averageSold[key] = Math.round(totalSold / groupedSales[key].length);
	});

	return averageSold;
};

export const getAverageStocked: GetAverageStocked = (groupedSales: Record<string, SaleRecord[]>) => {
	let averageStocked: Record<string, number> = {};

	Object.keys(groupedSales).forEach((key) => {
		// Formula: average stocked = sum of units stocked / number of sales records, rounded to a whole unit.
		let totalStocked = groupedSales[key].reduce((prev, amount) => prev + amount.amountStocked, 0);
		averageStocked[key] = Math.round(totalStocked / groupedSales[key].length);
	});

	return averageStocked;
};

export const getSellThroughRate: GetSellThroughRate = (groupedSales: Record<string, SaleRecord[]>) => {
	let sellThroughRate: Record<string, number> = {};
	let averageSold = getAverageSold(groupedSales);
	let averageStocked = getAverageStocked(groupedSales);

	Object.keys(averageSold).forEach((key) => {
		// Formula: sell-through rate (%) = (average sold / average stocked) * 100, rounded to a whole percent.
		sellThroughRate[key] = Math.round((averageSold[key] / averageStocked[key]) * 100);
	});

	return sellThroughRate;
};

export const recommend: Recommend = (groupedSales, productName, { marginInDecimal, weather }) => {
	if (!groupedSales || Object.keys(groupedSales).length === 0) {
		throw new Error("Sales data is required");
	};
	if (!groupedSales[productName]) {
		throw new Error("Invalid product name");
	};

	const averageSold = getAverageSold(groupedSales)[productName];
	// Formula: weather modifier = 0.9 for rain, 0.95 for clouds, or 1 for sun.
	const weatherMod = weather === "rainy" ? 0.9 : weather === "cloudy" ? 0.95 : 1;
	// Formula: amount to make = average sold * (1 + margin) * weather modifier, rounded to a whole unit.
	const amountToMake = Math.round(averageSold * (1 + marginInDecimal) * weatherMod);

	return {productName, amountToMake};
}

export const printPackingList: PrintPackingList = (sales, { marginInDecimal, weather }) => {
	const recommendations: Recommendation[] = []
	const groupedSales = groupUnsoldOut(sales);

	Object.keys(groupedSales).forEach((key) => {
		recommendations.push(recommend(groupedSales, key, { marginInDecimal, weather }));
	})
	

	let list = `Your recommended packing list for a ${weather} weather is:\n\n`;
	for (const rec of recommendations) {
		list += `${rec.productName}: ${rec.amountToMake}\n`
	}

	return list
}

export const estimateWastage: EstimateWastage = (groupedSales) => {
	let wasteEstimate: Record<string, number> = {}
	let averageStocked = getAverageStocked(groupedSales)
	let averageSold = getAverageSold(groupedSales)

	Object.keys(averageStocked).forEach((key) => {
		// Formula: waste estimate (%) = ((average stocked - average sold) / average stocked) * 100
		wasteEstimate[key] = Math.round(((averageStocked[key] - averageSold[key]) / averageStocked[key]) * 100);
	})

	return wasteEstimate
}