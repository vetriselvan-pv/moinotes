package com.moiinote.moiinotes.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping; 
 


@RestController
public class InterviewConsoleController {

    @GetMapping("/")
    public String emptyPath() {
        return "Hello vetriselvan";
    }
    

    @GetMapping("/interviewconsole")
    public String getMethodName() {
        return new String("Hi Interview Console");
    }
    

}
