package com.easyticket.enums;

public enum CancellationReason {
    CHANGE_OF_PLANS("Change of plans"),
    TRAVEL_NO_LONGER_NEEDED("Travel no longer needed"),
    DATE_CHANGE("Date change"),
    OTHER("Other");

    private final String label;

    CancellationReason(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static CancellationReason from(String raw) {
        if (raw == null) {
            return null;
        }
        String value = raw.trim();
        for (CancellationReason item : values()) {
            if (item.name().equalsIgnoreCase(value) || item.label.equalsIgnoreCase(value)) {
                return item;
            }
        }
        return null;
    }
}
