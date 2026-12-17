using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using VelociType.Api.DTOs.Words;
using VelociType.Api.Interfaces.Services;

namespace VelociType.Api.Controllers;

[ApiController]
[Route("api/words")]
public sealed class WordsController(
    IWordService wordService
) : ControllerBase
{
    [HttpGet]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    [ProducesResponseType<WordsResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public ActionResult<WordsResponse> GetRandomWords(
        [FromQuery, Range(1, 1000)] int count = 200
    )
    {
        var words = wordService.GetRandomWords(count);

        return Ok(new WordsResponse(words));
    }
}