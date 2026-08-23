package com.acadine.education.notification;

public interface SmsProvider {
    void sendSms(String mobile, String message);
}
