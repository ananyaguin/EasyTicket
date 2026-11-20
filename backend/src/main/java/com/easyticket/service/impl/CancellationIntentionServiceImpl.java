package com.easyticket.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import com.easyticket.dto.CreateIntentionRequest;
import com.easyticket.dto.IntentionResponse;
import com.easyticket.entity.CancellationIntention;
import com.easyticket.enums.CancellationReason;
import com.easyticket.enums.IntentionStatus;
import com.easyticket.enums.TicketStatus;
import com.easyticket.enums.TravelClass;
import com.easyticket.exception.ApiException;
import com.easyticket.repository.CancellationIntentionRepository;
import com.easyticket.service.CancellationIntentionService;
import com.easyticket.service.NotificationService;
import com.easyticket.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CancellationIntentionServiceImpl implements CancellationIntentionService {

    private final CancellationIntentionRepository intentions;
    private final UserService userService;
    private final NotificationService notifications;

    public CancellationIntentionServiceImpl(
            CancellationIntentionRepository intentions,
            UserService userService,
            NotificationService notifications
    ) {
        this.intentions = intentions;
        this.userService = userService;
        this.notifications = notifications;
    }

    @Override
    @Transactional
    public IntentionResponse create(Long contributorId, CreateIntentionRequest request) {
        expirePast();
        if (sameStation(request.originStation(), request.destinationStation())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Origin and destination must be different");
        }
        if (!hasLetter(request.originStation()) || !hasLetter(request.destinationStation())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Enter a valid station name");
        }
        if (request.trainNumber().chars().noneMatch(Character::isDigit)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Enter a valid train number");
        }
        TravelClass travelClass = TravelClass.from(request.travelClass());
        if (travelClass == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Travel class is not valid");
        }
        TicketStatus ticketStatus = TicketStatus.from(request.ticketStatus());
        if (ticketStatus == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Ticket status is not valid");
        }
        CancellationReason reason = CancellationReason.from(request.cancellationReason());
        if (reason == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cancellation reason is not valid");
        }

        CancellationIntention intention = new CancellationIntention();
        intention.setContributor(userService.requireById(contributorId));
        intention.setOriginStation(request.originStation());
        intention.setDestinationStation(request.destinationStation());
        intention.setJourneyDate(request.journeyDate());
        intention.setTrainNumber(request.trainNumber());
        intention.setTrainName(request.trainName());
        intention.setTravelClass(travelClass);
        intention.setTicketStatus(ticketStatus);
        intention.setCancellationReason(reason);
        intention.setStatus(IntentionStatus.ACTIVE);
        CancellationIntention saved = intentions.save(intention);
        notifications.afterNewIntention(saved.getId());
        return IntentionResponse.from(saved);
    }

    @Override
    @Transactional
    public List<IntentionResponse> list(Long contributorId) {
        expirePast();
        return intentions.findByContributorIdOrderByCreatedAtDesc(contributorId).stream()
                .map(IntentionResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public IntentionResponse get(Long contributorId, Long intentionId) {
        expirePast();
        return IntentionResponse.from(owned(contributorId, intentionId));
    }

    @Override
    @Transactional
    public IntentionResponse withdraw(Long contributorId, Long intentionId) {
        expirePast();
        CancellationIntention intention = owned(contributorId, intentionId);
        if (intention.getStatus() == IntentionStatus.WITHDRAWN) {
            throw new ApiException(HttpStatus.CONFLICT, "This intention is already withdrawn");
        }
        if (intention.getStatus() != IntentionStatus.ACTIVE) {
            throw new ApiException(HttpStatus.CONFLICT, "An expired intention cannot be withdrawn");
        }
        intention.setStatus(IntentionStatus.WITHDRAWN);
        return IntentionResponse.from(intentions.save(intention));
    }

    /**
     * A journey date before today is no longer active. One update marks only ACTIVE rows,
     * and it runs before contributor reads and withdrawals plus once a day at 00:05.
     */
    @Override
    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void expirePastIntentions() {
        expirePast();
    }

    private void expirePast() {
        intentions.expireActiveBefore(IntentionStatus.EXPIRED, IntentionStatus.ACTIVE, LocalDate.now(), LocalDateTime.now());
    }

    private CancellationIntention owned(Long contributorId, Long intentionId) {
        return intentions.findByIdAndContributorId(intentionId, contributorId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Intention not found"));
    }

    private static boolean sameStation(String origin, String destination) {
        return origin.toLowerCase(Locale.ROOT).equals(destination.toLowerCase(Locale.ROOT));
    }

    private static boolean hasLetter(String value) {
        return value.codePoints().anyMatch(Character::isLetter);
    }
}
