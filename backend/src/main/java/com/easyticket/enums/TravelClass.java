package com.easyticket.enums;

public enum TravelClass {
    SLEEPER("Sleeper"),
    AC_3_TIER("AC 3 Tier"),
    AC_2_TIER("AC 2 Tier"),
    AC_FIRST("AC First"),
    CHAIR_CAR("Chair Car");

    private final String label;

    TravelClass(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static TravelClass from(String raw) {
        if (raw == null) {
            return null;
        }
        String value = raw.trim();
        for (TravelClass item : values()) {
            if (item.name().equalsIgnoreCase(value) || item.label.equalsIgnoreCase(value)) {
                return item;
            }
        }
        return null;
    }
}
