export function Fee(vehicleType, hours) {
    const carPricebase = 5000;
    const carPricehourly = 7000;
    const motorPricebase = 3000;
    const motorPricehourly = 5000;
    let finalPrice = 0;

    for (let i = 1; i <= hours; i++) {
        if (vehicleType === "car") {
            if (i <= 2) {
                finalPrice = carPricebase;
            }else if (i > 2 && i <= 12) {
                finalPrice += carPricebase
            }else if (i > 12) {
                finalPrice += carPricehourly;
            }
        }else if (vehicleType === "motorcycle") {
            if (i <= 2) {
                finalPrice = motorPricebase;
            }else if (i > 2 && i <= 12) {
                finalPrice += motorPricebase;
            }else if (i > 12) {
                finalPrice += motorPricehourly;
            }
        }
    }

    return finalPrice;
}