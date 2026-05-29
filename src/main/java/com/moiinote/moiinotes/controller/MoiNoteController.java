package com.moiinote.moiinotes.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.moiinote.moiinotes.services.MoiinoteService;

import jakarta.validation.Valid;

import java.io.ByteArrayInputStream; 
import java.util.List;

import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.moiinote.moiinotes.dto.request.MoinoteRequestDTO;
import com.moiinote.moiinotes.dto.response.MoinoteResponseDTO;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping; 

@RestController
@RequestMapping("/moinote")
public class MoiNoteController {

    private final MoiinoteService moiinoteService;

    public MoiNoteController(MoiinoteService moiinoteService) {
        this.moiinoteService = moiinoteService;
    }

    @PostMapping()
    public ResponseEntity<MoinoteResponseDTO> saveMoi(@Valid @RequestBody MoinoteRequestDTO request) {
        MoinoteResponseDTO moinoteResponseDTO = moiinoteService.create(request);
        return new ResponseEntity<>(moinoteResponseDTO, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<MoinoteResponseDTO> findById(@PathVariable Long id) {
        return ResponseEntity.ok(moiinoteService.getById(id));
    }

    @GetMapping("")
    public ResponseEntity<List<MoinoteResponseDTO>> getAll() {
        return ResponseEntity.ok(moiinoteService.getAll());
    }

    @PutMapping("/{id}")
    public ResponseEntity<MoinoteResponseDTO> update(@PathVariable Long id, @RequestBody MoinoteRequestDTO entity) {
        MoinoteResponseDTO moinote = moiinoteService.update(id, entity);
        return ResponseEntity.ok(moinote);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        moiinoteService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/download")
    public ResponseEntity<InputStreamResource> download() {
        try{
            ByteArrayInputStream in = moiinoteService.download();
            HttpHeaders httpHeaders = new HttpHeaders();
            httpHeaders.add("Content-Disposition", "attachment; filename=Moi_Note.xlsx"); 
            return ResponseEntity.ok().headers(httpHeaders).contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
            .body(new InputStreamResource(in));
        }catch(Exception e){
           return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

}
