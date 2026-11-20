package com.easyticket.enums;

public enum TicketStatus {
    CANCELLATION_PLANNED("Cancellation planned"),
    YET_TO_CANCEL("Yet to cancel with the railway"),
    ALREADY_CANCELLED("Already cancelled with the railway");

    private final String label;

    TicketStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static TicketStatus from(String raw) {
        if (raw == null) {
            return null;
        }
        String value = raw.trim();
        for (TicketStatus item : values()) {
            if (item.name().equalsIgnoreCase(value) || item.label.equalsIgnoreCase(value)) {
                return item;
            }
        }
        return null;
    }
}
