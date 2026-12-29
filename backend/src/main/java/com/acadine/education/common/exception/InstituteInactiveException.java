package com.acadine.education.common.exception;

/**
 * Thrown when a user belonging to an inactive institute attempts to sign in
 * or continue an authenticated session.
 */
public class InstituteInactiveException extends RuntimeException {

    public static final String DEFAULT_MESSAGE =
        "This institute is currently inactive. Please contact Edvexa Team to restore access.";

    public InstituteInactiveException() {
        super(DEFAULT_MESSAGE);
    }

    public InstituteInactiveException(String message) {
        super(message);
    }
}
