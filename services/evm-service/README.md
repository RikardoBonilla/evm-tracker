# evm-service

NestJS service with no database. It receives activity values (BAC, planned %, completed %, AC)
and returns the Earned Value indicators per activity and consolidated per project:
PV, EV, CV, SV, CPI, SPI, EAC and VAC, plus the CPI and SPI interpretation.

When an indicator cannot be calculated (for example CPI when AC is 0), it returns `null`
with a reason code instead of a misleading number.
