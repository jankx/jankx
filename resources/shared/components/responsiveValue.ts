/**
 * Responsive value object shared by blocks that keep one map per breakpoint
 * instead of one attribute per breakpoint (`x`, `xTablet`, `xMobile`).
 */
export interface ResponsiveValue {
	ultrawide?: number;
	desktop: number;
	tablet: number;
	mobile: number;
}
