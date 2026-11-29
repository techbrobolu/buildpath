type Weather = "rainy" | "sunny" | "cloudy";

interface SaleRecord {
	week: number;
	productName: string;
	amountStocked: number;
	amountSold: number;
	isSoldOut: boolean;
	weather: Weather;
}

interface Recommendation {
	productName: string;
	amountToMake: number;
}

interface Options {
	marginInDecimal: number;
	weather: Weather;
}

type GroupUnsoldOut = (sales: SaleRecord[]) => Record<string, SaleRecord[]>;
type GroupByProduct = (sales: SaleRecord[]) => Record<string, SaleRecord[]>;
type GetAverageSold = (groupedSales: Record<string, SaleRecord[]>) => Record<string, number>;
type GetAverageStocked = (groupedSales: Record<string, SaleRecord[]>) => Record<string, number>;
type GetSellThroughRate = (sales: Record<string, SaleRecord[]>) => Record<string, number>;
type Recommend = (
	groupedSales: Record<string, SaleRecord[]>,
	productName: string,
	{ marginInDecimal, weather }: Options,
) => Recommendation;
type PrintPackingList = (
	sales: SaleRecord[],
	{ marginInDecimal, weather }: Options,
) => string;
type EstimateWastage = (groupedSales: Record<string, SaleRecord[]>) => Record<string, number>;

export {
	Weather,
	SaleRecord,
	GroupByProduct,
	GetAverageSold,
	GetAverageStocked,
	GetSellThroughRate,
	Recommend,
	Recommendation,
	Options,
	PrintPackingList,
	GroupUnsoldOut,
	EstimateWastage,
};
